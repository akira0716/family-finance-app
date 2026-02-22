import type { Route } from "./+types/home";
import { Welcome } from "../welcome/welcome";
import { Link } from "react-router";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Family Finance App" },
    { name: "description", content: "Welcome to Family Finance App!" },
  ];
}

export default function Home() {
  return (
    <div className="relative">
      <div className="absolute top-4 right-4 z-10">
        <Link
          to="/login"
          className="px-6 py-2 bg-[#bf0000] text-white rounded-full font-bold shadow-md hover:bg-[#a30000] transition-all"
        >
          ログイン
        </Link>
      </div>
      <Welcome />
    </div>
  );
}
