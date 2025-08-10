"use client";
import { UploadButton } from "@/utils/uploadthing";
import Link from "next/link";
import { Upload, ArrowLeft, CheckCircle, AlertCircle } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export default function ExampleUploader() {
    const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
    const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50">
            {/* Navigation Header */}
            <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <Link href="/" className="flex-shrink-0 flex items-center group">
                                <Image src="/Maruti_Suzuki_logo.png" alt="Maruti Suzuki" width={32} height={32} className="h-8 w-8 object-contain" />
                                <span className="ml-2 text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">Maruti Suzuki</span>
                            </Link>
                        </div>
                        <div className="flex items-center">
                            <Link
                                href="/"
                                className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center"
                            >
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Home
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="text-center mb-12">
                    <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Upload className="h-10 w-10 text-blue-600" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        File Uploader
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Upload training materials, documents, videos, and other resources to the system.
                    </p>
                </div>

                {/* Upload Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
                    <div className="text-center">
                        <div className="mb-6">
                            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                                Upload Files
                            </h2>
                            <p className="text-gray-600">
                                Select files to upload to the training system
                            </p>
                        </div>

                        {/* Upload Button */}
                        <div className="mb-6">
                            <UploadButton
                                endpoint="imageUploader"
                                onClientUploadComplete={(res) => {
                                    console.log("Files:", res);
                                    setUploadStatus('success');
                                    if (res) {
                                        const fileNames = res.map(file => file.name || 'Unknown file');
                                        setUploadedFiles(fileNames);
                                    }
                                }}
                                onUploadError={(error: Error) => {
                                    console.error("Upload error:", error);
                                    setUploadStatus('error');
                                }}
                                onUploadBegin={() => {
                                    setUploadStatus('uploading');
                                }}
                            />
                        </div>

                        {/* Status Messages */}
                        {uploadStatus === 'uploading' && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                <div className="flex items-center justify-center">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
                                    <span className="text-blue-800 font-medium">Uploading files...</span>
                                </div>
                            </div>
                        )}

                        {uploadStatus === 'success' && (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                                <div className="flex items-center justify-center mb-2">
                                    <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                                    <span className="text-green-800 font-medium">Upload Completed Successfully!</span>
                                </div>
                                {uploadedFiles.length > 0 && (
                                    <div className="text-sm text-green-700">
                                        Uploaded: {uploadedFiles.join(', ')}
                                    </div>
                                )}
                            </div>
                        )}

                        {uploadStatus === 'error' && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                                <div className="flex items-center justify-center">
                                    <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                                    <span className="text-red-800 font-medium">Upload Failed</span>
                                </div>
                                <p className="text-sm text-red-700 mt-1">
                                    Please try again or contact support if the issue persists.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Information Section */}
                <div className="grid gap-6 md:grid-cols-2">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Supported Formats</h3>
                        <ul className="space-y-2 text-sm text-gray-600">
                            <li className="flex items-center">
                                <div className="w-2 h-2 bg-blue-400 rounded-full mr-3"></div>
                                Images: JPG, PNG, GIF, WebP
                            </li>
                            <li className="flex items-center">
                                <div className="w-2 h-2 bg-blue-400 rounded-full mr-3"></div>
                                Documents: PDF, DOC, DOCX
                            </li>
                            <li className="flex items-center">
                                <div className="w-2 h-2 bg-blue-400 rounded-full mr-3"></div>
                                Videos: MP4, WebM, MOV
                            </li>
                        </ul>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Upload Guidelines</h3>
                        <ul className="space-y-2 text-sm text-gray-600">
                            <li className="flex items-center">
                                <div className="w-2 h-2 bg-green-400 rounded-full mr-3"></div>
                                Maximum file size: 10MB
                            </li>
                            <li className="flex items-center">
                                <div className="w-2 h-2 bg-green-400 rounded-full mr-3"></div>
                                Use descriptive file names
                            </li>
                            <li className="flex items-center">
                                <div className="w-2 h-2 bg-green-400 rounded-full mr-3"></div>
                                Ensure content is work-appropriate
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Navigation */}
                <div className="mt-8 text-center">
                    <Link
                        href="/"
                        className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Return to Training Modules
                    </Link>
                </div>
            </main>
        </div>
    );
}
