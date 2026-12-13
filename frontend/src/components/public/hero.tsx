import { ServicesCategory, type ServicesCatergory } from "@/lib/services";
import Card from "../widget/card";
import str from "@/lib/strings";

export default function HeroSection() {
  return (
    <div className="flex flex-col md:flex-row bg-primary text-white-std justify-evenly md:justify-between md:items-center min-h-full w-full px-5 md:px-15">
      <div className="flex flex-col w-[25%-0.5rem] md:w-[15%-0.5rem]">
        <span className="text-secondary font-serif text-lg md:text-xl">
          {str("welcome")}
        </span>
        <div className="flex md:flex-col">
          <span className="text-4xl font-semibold md:text-6xl">
            {str("locality")},
          </span>
          <span className="text-4xl font-semibold md:text-6xl">
            {str("province")}
          </span>
        </div>
        <span className="mt-3">{str("hero_tag")}</span>
        <div className="flex gap-2"></div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-2 gap-2 ">
        <span className="col-span-2 md:hidden">Mga Pangunahing Serbisyo</span>
        {ServicesCategory.map((cat: ServicesCatergory, i: number) => {
          const Icon = cat.icon;
          return cat.featured ? (
            <Card key={i} className="flex flex-col gap-3">
              <div className="flex border-background justify-between">
                <Icon size={18} strokeWidth={1.8} aria-hidden />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm">{cat.name}</span>
                <span className="text-xs">{cat.description}</span>
              </div>
            </Card>
          ) : null;
        })}
      </div>
    </div>
  );
}
