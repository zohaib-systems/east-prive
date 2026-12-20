"use client";

import { useCallback, useSyncExternalStore } from "react";
import { featuredReviews } from "@/lib/review-data";

export type Review = {
  name: string;
  rating?: number;
  text: string;
  date?: string;
};

const EMPTY_REVIEWS: Review[] = [];
const reviewSnapshots = new Map<string, Review[]>();
const reviewListeners = new Map<string, Set<() => void>>();

function storageKey(productId: string) {
  return `east-prive-reviews-${productId}`;
}

function readReviews(productId: string): Review[] {
  const key = storageKey(productId);
  const saved = window.localStorage.getItem(key);
  if (!saved) return [];
  try {
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Review data is not an array.");
    return parsed.filter(
      (review): review is Review =>
        typeof review?.name === "string" &&
        (review?.rating === undefined || Number.isInteger(review.rating)) &&
        typeof review?.text === "string" &&
        (review?.date === undefined || typeof review.date === "string"),
    );
  } catch (error) {
    console.error("Could not restore saved product reviews.", error);
    window.localStorage.removeItem(key);
    return [];
  }
}

function getSnapshot(productId: string) {
  if (typeof window === "undefined") return EMPTY_REVIEWS;
  if (!reviewSnapshots.has(productId)) {
    const savedReviews = readReviews(productId);
    const starterReviews = featuredReviews
      .filter((review) => review.productId === productId)
      .map(({ name, text }) => ({ name, text }));
    reviewSnapshots.set(
      productId,
      [
        ...starterReviews,
        ...savedReviews.filter(
          (saved) =>
            !starterReviews.some(
              (starter) => starter.name === saved.name && starter.text === saved.text,
            ),
        ),
      ],
    );
  }
  return reviewSnapshots.get(productId) ?? EMPTY_REVIEWS;
}

function getServerSnapshot(productId: string) {
  return featuredReviews
    .filter((review) => review.productId === productId)
    .map(({ name, text }) => ({ name, text }));
}

function notify(productId: string) {
  reviewListeners.get(productId)?.forEach((listener) => listener());
}

function subscribe(productId: string, listener: () => void) {
  const listeners = reviewListeners.get(productId) ?? new Set<() => void>();
  listeners.add(listener);
  reviewListeners.set(productId, listeners);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === storageKey(productId)) {
      reviewSnapshots.set(productId, readReviews(productId));
      notify(productId);
    }
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function useProductReviews(productId: string) {
  const subscribeToProduct = useCallback(
    (listener: () => void) => subscribe(productId, listener),
    [productId],
  );
  const getProductSnapshot = useCallback(() => getSnapshot(productId), [productId]);
  const getServerProductSnapshot = useCallback(() => getServerSnapshot(productId), [productId]);
  return useSyncExternalStore(subscribeToProduct, getProductSnapshot, getServerProductSnapshot);
}

export function addProductReview(productId: string, review: Review) {
  const updated = [review, ...getSnapshot(productId)];
  window.localStorage.setItem(storageKey(productId), JSON.stringify(updated));
  reviewSnapshots.set(productId, updated);
  notify(productId);
}
