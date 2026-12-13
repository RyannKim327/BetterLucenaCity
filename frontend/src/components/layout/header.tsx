import BetterLC from "@/assets/better-lucena-city.svg";
import ThemeToggle from "../theme/theme-toggle";
import { Link } from "react-router";
import str from "@/lib/strings";

export default function Header() {
  return (
    <div className="flex flex-col w-full">
      <div className="flex justify-center gap-2 bg-primary text-white py-1">
        <span>National Hotline: 911</span>
      </div>
      <div className="flex w-full justify-end px-8 pt-2">
        <Link to="https://bettergov.ph" target="_blank" className="text-xs">
          BetterGov.PH
        </Link>
      </div>
      <div className="flex items-center border-y-2 border-y-container border-y-solid shadow-container justify-between w-full px-10 py-3">
        <div className="flex gap-2">
          <img width={36} height={36} className="" src={BetterLC} />
          <div className="flex flex-col">
            <span className="font-bold">Better Lucena City</span>
            <span className="text-xs">
              {str("locality")}, {str("province")}
            </span>
          </div>
        </div>
        <div>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
