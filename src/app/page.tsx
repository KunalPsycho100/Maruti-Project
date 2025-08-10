import { getAppData, type Data } from "@/lib/data";
import Link from "next/link";
import { BookOpen, Users, FileText, Settings } from "lucide-react";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data: Data = await getAppData();
  const categories = data?.mainPage?.categories ?? [];

  // Precompute counts if needed in future UI
  // const totalLines = categories.reduce((acc, cat) => acc + cat.lines.length, 0);
  // const totalModules = categories.reduce((acc, cat) =>
  //   acc + cat.lines.reduce((lineAcc, line) => lineAcc + line.wisModules.length, 0), 0);

  return (
    <div className="min-h-screen">
      {/* Navigation Header */}
      <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <Image src="/Maruti_Suzuki_logo.png" alt="Maruti Suzuki" width={400} height={100} className=" h-10 w-auto object-contain" />
              </div>
            </div>
            <div className="flex items-center space-x-4">

              <Link
                href="/kunal-maruti"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center transition-colors"
              >
                <Settings className="h-4 w-4 mr-2" />
                Admin Panel
              </Link>
            </div>
          </div>
        </div>
      </nav>





      {/* Categories Section */}
      <section id="categories" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Training Categories
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Choose your category to access specific training modules and work instructions
            </p>
          </div>

          {categories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {categories.map((category) => {
                const moduleCount = category.lines.reduce((acc, line) => acc + line.wisModules.length, 0);
                return (
                  <Link
                    key={category.id}
                    href={`/${encodeURIComponent(category.id)}`}
                    className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200 hover:border-blue-300"
                  >
                    <div className="p-6">
                      <div className="flex items-center mb-4">
                        <div className="bg-blue-100 group-hover:bg-blue-200 w-12 h-12 rounded-lg flex items-center justify-center transition-colors">
                          <BookOpen className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <h3 className="text-xl font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                            {category.name}
                          </h3>
                        </div>
                      </div>
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-2" />
                          {category.lines.length} Production Lines
                        </div>
                        <div className="flex items-center">
                          <FileText className="h-4 w-4 mr-2" />
                          {moduleCount} Training Modules
                        </div>
                      </div>
                      <div className="mt-4 flex items-center text-blue-600 group-hover:text-blue-700 font-medium">
                        View Details
                        <svg className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Categories Available</h3>
              <p className="text-gray-600 mb-6">Get started by adding categories through the admin panel.</p>
              <Link
                href="/kunal-maruti"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center"
              >
                <Settings className="h-5 w-5 mr-2" />
                Go to Admin Panel
              </Link>
            </div>
          )}
        </div>
      </section>


    </div>
  );
}
