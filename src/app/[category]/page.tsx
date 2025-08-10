import { getAppData, type Data, type Category } from "@/lib/data";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, ArrowLeft, Users, FileText, Home } from "lucide-react";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function CategoryPage(props: { params: Promise<{ category: string }> }) {
    const { category } = await props.params;
    const data: Data = await getAppData();
    const categories: Category[] = data?.mainPage?.categories ?? [];
    const slug = category.toLowerCase();
    const cat = categories.find(
        (c) => c.id.toLowerCase() === slug || c.name.toLowerCase() === slug
    );
    if (!cat) return notFound();

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50">
            {/* Navigation Header */}
            <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 flex items-center">
                                <Image src="/Maruti_Suzuki_logo.png" alt="Maruti Suzuki" width={400} height={100} className=" h-10 w-auto object-contain" />
                            </div>
                        </div>
                        <div className="flex items-center">
                            <Link
                                href="/"
                                className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center"
                            >
                                <Home className="h-4 w-4 mr-2" />
                                Home
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Breadcrumb */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <nav className="flex items-center space-x-2 text-sm">
                        <Link href="/" className="text-blue-600 hover:text-blue-800 transition-colors">
                            Home
                        </Link>
                        <span className="text-gray-400">/</span>
                        <span className="text-gray-900 font-medium">{cat.name}</span>
                    </nav>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header Section */}
                <div className="mb-8">
                    <div className="flex items-center mb-4">
                        <div className="bg-blue-100 w-16 h-16 rounded-xl flex items-center justify-center mr-4">
                            <BookOpen className="h-8 w-8 text-blue-600" />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                                {cat.name}
                            </h1>
                            <p className="text-lg text-gray-600 mt-2">
                                Production lines and training modules for {cat.name}
                            </p>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center space-x-6 text-sm text-gray-600">
                        <div className="flex items-center">
                            <Users className="h-4 w-4 mr-1" />
                            {cat.lines?.length ?? 0} Production Lines
                        </div>
                        <div className="flex items-center">
                            <FileText className="h-4 w-4 mr-1" />
                            {cat.lines?.reduce((acc, line) => acc + (line.wisModules?.length ?? 0), 0)} Total Modules
                        </div>
                    </div>
                </div>

                {/* Lines Grid */}
                {cat.lines && cat.lines.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {cat.lines.map((line) => (
                            <Link
                                key={line.id}
                                href={`/${encodeURIComponent(cat.id)}/${encodeURIComponent(line.id)}`}
                                className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-blue-300 overflow-hidden"
                            >
                                <div className="p-6">
                                    <div className="flex items-center mb-4">
                                        <div className="bg-blue-50 group-hover:bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center transition-colors">
                                            <Users className="h-6 w-6 text-blue-600" />
                                        </div>
                                        <div className="ml-4 flex-1">
                                            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                                                {line.name}
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center text-sm text-gray-600">
                                            <FileText className="h-4 w-4 mr-2" />
                                            {line.wisModules?.length ?? 0} Training Modules
                                        </div>
                                        {line.wisModules && line.wisModules.length > 0 && (
                                            <div className="text-xs text-gray-500">
                                                Recent: {line.wisModules.slice(0, 2).map(m => m.name).join(", ")}
                                                {line.wisModules.length > 2 && ` + ${line.wisModules.length - 2} more`}
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-4 flex items-center text-blue-600 group-hover:text-blue-700 font-medium text-sm">
                                        View Modules
                                        <svg className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
                        <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Production Lines</h3>
                        <p className="text-gray-600 mb-6">No production lines have been created for this category yet.</p>
                        <Link
                            href="/kunal-maruti"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center"
                        >
                            Add Production Lines
                        </Link>
                    </div>
                )}

                {/* Back Button */}
                <div className="mt-8">
                    <Link
                        href="/"
                        className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Categories
                    </Link>
                </div>
            </main>
        </div>
    );
}