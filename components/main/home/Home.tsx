import { SliderSlide } from "@/hooks/useShopData";
import { createClient } from "@/utils/supabase/server";
import { DefaultHomepage } from "./HomeTemplate";

async function getSlides() {
  const supabase = createClient();

  const { data: slides } = await supabase
    .from("slider_slides")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

  return (slides as unknown as SliderSlide[]) || [];
}

export default async function Home() {
  const slides = await getSlides();

  return <DefaultHomepage initialSlides={slides} />;
}
