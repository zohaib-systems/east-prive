import { isSupabaseConfigured } from "@/lib/supabase/config";
import TrackOrderContent from "./track-order-content";

export default function TrackOrderPage() {
  return <TrackOrderContent supabaseConfigured={isSupabaseConfigured()} />;
}
