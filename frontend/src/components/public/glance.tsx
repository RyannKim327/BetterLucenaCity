import str from "@/lib/strings";

export default function GlanceSection() {
  return (
    <div className="flex flex-col py-5 px-5 md:px-15 h-full w-full">
      <span className="font-bold text-3xl">
        {str("locality")} at first glance
      </span>
      <div></div>
    </div>
  );
}
