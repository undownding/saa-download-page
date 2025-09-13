import Image from "next/image";
import ConfigInitializer from "@/components/ConfigInitializer";
import ReleaseList from "@/components/ReleaseList";

export default function Home() {
  return (
    <div className="font-sans min-h-screen p-4 sm:p-8 bg-white dark:bg-gray-900">
      <ConfigInitializer />
      <main className="container mx-auto py-8">
        <ReleaseList />
      </main>
    </div>
  );
}
