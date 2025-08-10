import { getAppData, type Data, type Category, type WisModule } from "@/lib/data";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, ArrowLeft, Home, PlayCircle, Download, FileText, Info } from "lucide-react";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function WisPage(props: { params: Promise<{ category: string; line: string; wis: string }> }) {
    const { category, line: lineParam, wis } = await props.params;
    const data: Data = await getAppData();
    const categories: Category[] = data?.mainPage?.categories ?? [];
    const catSlug = category.toLowerCase();
    const lineSlug = lineParam.toLowerCase();
    const wisSlug = wis.toLowerCase();
    const cat = categories.find(
        (c) => c.id.toLowerCase() === catSlug || c.name.toLowerCase() === catSlug
    );
    if (!cat) return notFound();
    const lineObj = cat.lines.find(
        (l) => l.id.toLowerCase() === lineSlug || l.name.toLowerCase() === lineSlug
    );
    if (!lineObj) return notFound();
    const mod = lineObj.wisModules.find(
        (m: WisModule) => m.id.toLowerCase() === wisSlug || m.name.toLowerCase() === wisSlug
    );
    if (!mod) return notFound();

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
                        <Link href={`/${encodeURIComponent(cat.id)}/${encodeURIComponent(lineObj.id)}`} className="text-blue-600 hover:text-blue-800 transition-colors">
                            {lineObj.name}
                        </Link>
                        <span className="text-gray-400">/</span>
                        <span className="text-gray-900 font-medium">{mod.name}</span>
                    </nav>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
                    <div className="flex items-start justify-between mb-6">
                        <div className="flex items-center">
                            <div className="bg-blue-100 w-16 h-16 rounded-xl flex items-center justify-center mr-4">
                                <BookOpen className="h-8 w-8 text-blue-600" />
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                                    {mod.name}
                                </h1>
                                {mod.sheetName && (
                                    <p className="text-lg text-gray-600 font-medium">
                                        {mod.sheetName}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex space-x-3">
                            {mod.pdfLink && (
                                <a
                                    href={mod.pdfLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors inline-flex items-center"
                                >
                                    <Download className="h-4 w-4 mr-2" />
                                    Open PDF
                                </a>
                            )}
                        </div>
                    </div>

                    {mod.description && (
                        <div className="bg-blue-50 rounded-lg p-4">
                            <div className="flex items-start">
                                <Info className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                                <div>
                                    <h3 className="font-semibold text-blue-900 mb-2">Description</h3>
                                    <p className="text-blue-800 leading-relaxed">{mod.description}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Video Section */}
                {mod.videoLink && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
                        <div className="flex items-center mb-4">
                            <PlayCircle className="h-6 w-6 text-green-600 mr-3" />
                            <h2 className="text-xl font-semibold text-gray-900">Training Video</h2>
                        </div>
                        <div className="aspect-video w-full overflow-hidden rounded-lg border border-gray-300 bg-black">
                            <video
                                src={mod.videoLink}
                                controls
                                className="h-full w-full"
                                preload="metadata"
                            >
                                Your browser does not support the video tag.
                            </video>
                        </div>
                    </div>
                )}

                {/* Resources Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
                    <div className="flex items-center mb-4">
                        <FileText className="h-6 w-6 text-gray-600 mr-3" />
                        <h2 className="text-xl font-semibold text-gray-900">Resources</h2>
                    </div>

                    {(mod.pdfLink || mod.videoLink) ? (
                        <div className="grid gap-4 sm:grid-cols-2">
                            {mod.pdfLink && (
                                <a
                                    href={mod.pdfLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors group"
                                >
                                    <div className="bg-red-100 group-hover:bg-red-200 w-12 h-12 rounded-lg flex items-center justify-center mr-4 transition-colors">
                                        <Download className="h-6 w-6 text-red-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900 group-hover:text-red-600 transition-colors">
                                            PDF Document
                                        </h3>
                                        <p className="text-sm text-gray-600">Download training manual</p>
                                    </div>
                                </a>
                            )}

                            {mod.videoLink && (
                                <div className="flex items-center p-4 border border-green-300 rounded-lg bg-green-50">
                                    <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mr-4">
                                        <PlayCircle className="h-6 w-6 text-green-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">Training Video</h3>
                                        <p className="text-sm text-gray-600">Available above</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                            <p>No resources available for this module.</p>
                        </div>
                    )}
                </div>

                {/* Navigation */}
                <div className="flex flex-wrap gap-4">
                    <Link
                        href={`/${encodeURIComponent(cat.id)}/${encodeURIComponent(lineObj.id)}`}
                        className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to {lineObj.name}
                    </Link>
                    <Link
                        href={`/${encodeURIComponent(cat.id)}`}
                        className="inline-flex items-center text-gray-600 hover:text-gray-800 font-medium transition-colors"
                    >
                        {cat.name}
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