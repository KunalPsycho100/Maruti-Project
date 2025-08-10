import { getAppData, type Data, type Category, type WisModule } from "@/lib/data";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, ArrowLeft, FileText, Home, PlayCircle, Download } from "lucide-react";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function LinePage(props: { params: Promise<{ category: string; line: string }> }) {
    const { category, line: lineParam } = await props.params;
    const data: Data = await getAppData();
    const categories: Category[] = data?.mainPage?.categories ?? [];
    const catSlug = category.toLowerCase();
    const lineSlug = lineParam.toLowerCase();
    const cat = categories.find(
        (c) => c.id.toLowerCase() === catSlug || c.name.toLowerCase() === catSlug
    );
    if (!cat) return notFound();
    const lineObj = cat.lines.find(
        (l) => l.id.toLowerCase() === lineSlug || l.name.toLowerCase() === lineSlug
    );
    if (!lineObj) return notFound();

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
                        <Link href={`/${encodeURIComponent(cat.id)}`} className="text-blue-600 hover:text-blue-800 transition-colors">
                            {cat.name}
                        </Link>
                        <span className="text-gray-400">/</span>
                        <span className="text-gray-900 font-medium">{lineObj.name}</span>
                    </nav>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header Section */}
                <div className="mb-8">
                    <div className="flex items-center mb-4">
                        <div className="bg-blue-100 w-16 h-16 rounded-xl flex items-center justify-center mr-4">
                            <FileText className="h-8 w-8 text-blue-600" />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                                {lineObj.name}
                            </h1>
                            <p className="text-lg text-gray-600 mt-2">
                                {cat.name} production line training modules
                            </p>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center space-x-6 text-sm text-gray-600">
                        <div className="flex items-center">
                            <FileText className="h-4 w-4 mr-1" />
                            {lineObj.wisModules?.length ?? 0} Training Modules
                        </div>
                    </div>
                </div>

                {/* Modules Grid */}
                {lineObj.wisModules && lineObj.wisModules.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {lineObj.wisModules.map((mod: WisModule) => (
                            <Link
                                key={mod.id}
                                href={`/${encodeURIComponent(cat.id)}/${encodeURIComponent(lineObj.id)}/${encodeURIComponent(mod.id)}`}
                                className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-blue-300 overflow-hidden"
                            >
                                <div className="p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="bg-blue-50 group-hover:bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center transition-colors">
                                            <BookOpen className="h-6 w-6 text-blue-600" />
                                        </div>
                                        <div className="flex space-x-2">
                                            {mod.videoLink && (
                                                <div className="bg-green-100 w-8 h-8 rounded-full flex items-center justify-center">
                                                    <PlayCircle className="h-4 w-4 text-green-600" />
                                                </div>
                                            )}
                                            {mod.pdfLink && (
                                                <div className="bg-red-100 w-8 h-8 rounded-full flex items-center justify-center">
                                                    <Download className="h-4 w-4 text-red-600" />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
                                            {mod.name}
                                        </h3>
                                        {mod.sheetName && (
                                            <p className="text-sm text-gray-600 mb-2 font-medium">
                                                {mod.sheetName}
                                            </p>
                                        )}
                                        {mod.description && (
                                            <p className="text-sm text-gray-600 line-clamp-3">
                                                {mod.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex space-x-3 text-xs text-gray-500">
                                            {mod.videoLink && (
                                                <span className="flex items-center">
                                                    <PlayCircle className="h-3 w-3 mr-1" />
                                                    Video
                                                </span>
                                            )}
                                            {mod.pdfLink && (
                                                <span className="flex items-center">
                                                    <Download className="h-3 w-3 mr-1" />
                                                    PDF
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-blue-600 group-hover:text-blue-700 font-medium text-sm">
                                            View Details →
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
                        <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Training Modules</h3>
                        <p className="text-gray-600 mb-6">No training modules have been created for this production line yet.</p>
                        <Link
                            href="/kunal-maruti"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center"
                        >
                            Add Training Modules
                        </Link>
                    </div>
                )}

                {/* Navigation */}
                <div className="mt-8 flex flex-wrap gap-4">
                    <Link
                        href={`/${encodeURIComponent(cat.id)}`}
                        className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to {cat.name}
                    </Link>
                    <Link
                        href="/"
                        className="inline-flex items-center text-gray-600 hover:text-gray-800 font-medium transition-colors"
                    >
                        <Home className="h-4 w-4 mr-2" />
                        Home
                    </Link>
                </div>
            </main>
        </div>
    );
}