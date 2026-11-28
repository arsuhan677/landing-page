import { SliderSlide } from "@/hooks/useShopData";
import { createClient } from "@/utils/supabase/server";
import { unstable_cache } from "next/cache";
import { DefaultHomepage } from "./HomeTemplate";

const getCachedHomepageData = unstable_cache(
  async () => {
    const supabase = createClient();

    const slidesQuery = supabase
      .from("slider_slides")
      .select("*")
      .eq("is_active", true)
      .order("sort_order");

    const [{ data: slides }] = await Promise.all([slidesQuery]);

    return {
      slides: (slides as unknown as SliderSlide[]) || [],
    };
  },
  ["homepage_data_default_v1"],
  { revalidate: 60, tags: ["homepage_data"] },
);

export default async function Home() {
  const { slides } = await getCachedHomepageData();

  return <DefaultHomepage initialSlides={slides} />;
}
