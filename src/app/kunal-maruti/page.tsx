"use client";
import { useEffect, useState } from "react";
import { UploadButton } from "@/utils/uploadthing";
import Link from "next/link";
import { Plus, Edit, Trash2, Save, Home, FolderPlus, Users, FileText, X, Check, AlertCircle } from "lucide-react";
import Image from "next/image";

type WisModule = {
    id: string;
    name: string;
    sheetName?: string;
    pdfLink?: string;
    videoLink?: string;
    description?: string;
};

type Line = {
    id: string;
    name: string;
    wisModules: WisModule[];
};

type Category = {
    id: string;
    name: string;
    lines: Line[];
};

type Data = {
    mainPage: {
        heading: string;
        categories: Category[];
    };
};

export default function AdminKunalMarutiPage() {
    const [data, setData] = useState<Data>({
        mainPage: {
            heading: "WIS Training Modules",
            categories: []
        }
    });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [creatingUser, setCreatingUser] = useState(false);
    const [newUserId, setNewUserId] = useState("");
    const [newUserPassword, setNewUserPassword] = useState("");
    const [newUserRole, setNewUserRole] = useState<"user" | "admin">("user");

    // Form states
    const [selectedCategory, setSelectedCategory] = useState<string>("");
    const [selectedLine, setSelectedLine] = useState<string>("");
    const [editingModule, setEditingModule] = useState<WisModule | null>(null);
    const [showModuleForm, setShowModuleForm] = useState(false);

    // New item forms
    const [showNewCategory, setShowNewCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState("");
    const [showNewLine, setShowNewLine] = useState(false);
    const [newLineName, setNewLineName] = useState("");
    const [moduleForm, setModuleForm] = useState<Partial<WisModule>>({});

    const generateId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    useEffect(() => {
        fetch("/api/data")
            .then((res) => res.json())
            .then((d) => setData(d))
            .catch(() => {
                console.error("Failed to load data");
            });
    }, []);

    const getSelectedCategoryObj = () => data.mainPage.categories.find(c => c.id === selectedCategory);
    const selectedCategoryObj = getSelectedCategoryObj();
    const selectedLineObj = selectedCategoryObj?.lines.find(l => l.id === selectedLine);

    async function saveData() {
        setSaving(true);
        setMessage(null);
        try {
            const res = await fetch("/api/data", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) {
                const j = await res.json().catch(() => ({}));
                throw new Error(j.error || `Save failed (${res.status})`);
            }
            const responseData = await res.json();
            setMessage(responseData.message || "Saved successfully.");
        } catch (error) {
            const err = error as Error;
            setMessage(err.message || "Failed to save.");
        } finally {
            setSaving(false);
        }
    }

    async function logout() {
        try {
            await fetch("/api/auth/logout", { method: "POST" });
        } finally {
            window.location.href = "/login";
        }
    }

    async function saveDataWith(nextData: Data) {
        setSaving(true);
        setMessage(null);
        try {
            const res = await fetch("/api/data", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(nextData),
            });
            if (!res.ok) {
                const j = await res.json().catch(() => ({}));
                throw new Error(j.error || `Save failed (${res.status})`);
            }
            const responseData = await res.json();
            setMessage(responseData.message || "Saved successfully.");
        } catch (error) {
            const err = error as Error;
            setMessage(err.message || "Failed to save.");
        } finally {
            setSaving(false);
        }
    }

    // Category operations
    async function addCategory() {
        if (!newCategoryName.trim()) return;
        const id = generateId(newCategoryName);
        if (data.mainPage.categories.some(c => c.id === id)) {
            setMessage("Category with this name already exists.");
            return;
        }
        const nextData: Data = {
            ...data,
            mainPage: {
                ...data.mainPage,
                categories: [...data.mainPage.categories, { id, name: newCategoryName.trim(), lines: [] }],
            },
        };
        setData(nextData);
        await saveDataWith(nextData);
        setNewCategoryName("");
        setShowNewCategory(false);
        setSelectedCategory(id);
        setMessage("Category added successfully.");
    }

    // Line operations
    async function addLine() {
        if (!newLineName.trim() || !selectedCategory) return;
        const id = generateId(newLineName);
        const categoryObj = getSelectedCategoryObj();
        if (!categoryObj) return;
        if (categoryObj.lines.some(l => l.id === id)) {
            setMessage("Line with this name already exists in this category.");
            return;
        }
        const nextData: Data = {
            ...data,
            mainPage: {
                ...data.mainPage,
                categories: data.mainPage.categories.map(cat =>
                    cat.id === selectedCategory
                        ? { ...cat, lines: [...cat.lines, { id, name: newLineName.trim(), wisModules: [] }] }
                        : cat
                ),
            },
        };
        setData(nextData);
        await saveDataWith(nextData);
        setNewLineName("");
        setShowNewLine(false);
        setSelectedLine(id);
        setMessage("Line added successfully.");
    }

    // Module operations
    async function saveModule() {
        if (!moduleForm.name?.trim() || !selectedCategory || !selectedLine) return;
        const id = editingModule?.id || generateId(moduleForm.name);
        const lineObj = selectedLineObj;
        if (!lineObj) return;

        if (!editingModule && lineObj.wisModules.some(m => m.id === id)) {
            setMessage("Module with this name already exists in this line.");
            return;
        }

        const newModule: WisModule = {
            id,
            name: moduleForm.name.trim(),
            sheetName: moduleForm.sheetName?.trim() || "",
            pdfLink: moduleForm.pdfLink?.trim() || "",
            videoLink: moduleForm.videoLink?.trim() || "",
            description: moduleForm.description?.trim() || "",
        };
        const nextData: Data = {
            ...data,
            mainPage: {
                ...data.mainPage,
                categories: data.mainPage.categories.map(cat =>
                    cat.id === selectedCategory
                        ? {
                            ...cat,
                            lines: cat.lines.map(line =>
                                line.id === selectedLine
                                    ? {
                                        ...line,
                                        wisModules: editingModule
                                            ? line.wisModules.map(m => (m.id === id ? newModule : m))
                                            : [...line.wisModules, newModule],
                                    }
                                    : line
                            ),
                        }
                        : cat
                ),
            },
        };
        setData(nextData);
        await saveDataWith(nextData);
        setModuleForm({});
        setEditingModule(null);
        setShowModuleForm(false);
        setMessage(editingModule ? "Module updated successfully." : "Module added successfully.");
    }

    async function deleteModule(moduleId: string) {
        if (!confirm("Are you sure you want to delete this module?")) return;
        const nextData: Data = {
            ...data,
            mainPage: {
                ...data.mainPage,
                categories: data.mainPage.categories.map(cat =>
                    cat.id === selectedCategory
                        ? {
                            ...cat,
                            lines: cat.lines.map(line =>
                                line.id === selectedLine
                                    ? { ...line, wisModules: line.wisModules.filter(m => m.id !== moduleId) }
                                    : line
                            ),
                        }
                        : cat
                ),
            },
        };
        setData(nextData);
        await saveDataWith(nextData);
        setMessage("Module deleted successfully.");
    }

    function editModule(module: WisModule) {
        setEditingModule(module);
        setModuleForm({ ...module });
        setShowModuleForm(true);
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50">
            {/* Navigation Header */}
            <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <Link href="/" className="flex-shrink-0 flex items-center group">
                                <Image src="/Maruti_Suzuki_logo.png" alt="Maruti Suzuki" width={32} height={32} className="h-8 w-8 object-contain" />
                                <span className="ml-2 text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">Maruti Suzuki</span>
                            </Link>
                            <div className="ml-6 text-gray-500">
                                <span className="text-sm">Admin Panel</span>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={saveData}
                                disabled={saving}
                                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
                            >
                                <Save className="h-4 w-4 mr-2" />
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                            <button
                                onClick={logout}
                                className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                            >
                                Logout
                            </button>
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

            {/* Status Message */}
            {message && (
                <div className="bg-white border-b border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                        <div className={`flex items-center ${message.includes('successfully') || message.includes('Saved') ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'} px-4 py-3 rounded-lg`}>
                            {message.includes('successfully') || message.includes('Saved') ? (
                                <Check className="h-5 w-5 mr-2" />
                            ) : (
                                <AlertCircle className="h-5 w-5 mr-2" />
                            )}
                            {message}
                        </div>
                    </div>
                </div>
            )}

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid gap-8 lg:grid-cols-3">
                    {/* Left Column - Categories & Lines */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Categories Section */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center">
                                    <FolderPlus className="h-6 w-6 text-blue-600 mr-3" />
                                    <h2 className="text-xl font-semibold text-gray-900">Categories</h2>
                                </div>
                                <button
                                    onClick={() => setShowNewCategory(true)}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Category
                                </button>
                            </div>

                            {showNewCategory && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                    <div className="flex gap-3">
                                        <input
                                            type="text"
                                            placeholder="Category name (e.g., AS1, AS2)"
                                            value={newCategoryName}
                                            onChange={(e) => setNewCategoryName(e.target.value)}
                                            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                        />
                                        <button
                                            onClick={addCategory}
                                            disabled={!newCategoryName.trim()}
                                            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                        >
                                            Add
                                        </button>
                                        <button
                                            onClick={() => setShowNewCategory(false)}
                                            className="text-gray-600 hover:text-gray-800 px-3 py-2 rounded-lg text-sm transition-colors"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="grid gap-3 sm:grid-cols-2">
                                {data.mainPage.categories.map((category) => (
                                    <button
                                        key={category.id}
                                        onClick={() => {
                                            setSelectedCategory(category.id);
                                            setSelectedLine("");
                                            setShowModuleForm(false);
                                        }}
                                        className={`text-left p-4 rounded-lg border transition-all ${selectedCategory === category.id
                                            ? 'border-blue-300 bg-blue-50 text-blue-700'
                                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                            }`}
                                    >
                                        <div className="font-medium">{category.name}</div>
                                        <div className="text-sm text-gray-600 mt-1">
                                            {category.lines.length} lines
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Lines Section */}
                        {selectedCategoryObj && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center">
                                        <Users className="h-6 w-6 text-green-600 mr-3" />
                                        <h2 className="text-xl font-semibold text-gray-900">
                                            {selectedCategoryObj.name} Lines
                                        </h2>
                                    </div>
                                    <button
                                        onClick={() => setShowNewLine(true)}
                                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
                                    >
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add Line
                                    </button>
                                </div>

                                {showNewLine && (
                                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                                        <div className="flex gap-3">
                                            <input
                                                type="text"
                                                placeholder="Line name (e.g., Line1, Line2)"
                                                value={newLineName}
                                                onChange={(e) => setNewLineName(e.target.value)}
                                                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                            />
                                            <button
                                                onClick={addLine}
                                                disabled={!newLineName.trim()}
                                                className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                            >
                                                Add
                                            </button>
                                            <button
                                                onClick={() => setShowNewLine(false)}
                                                className="text-gray-600 hover:text-gray-800 px-3 py-2 rounded-lg text-sm transition-colors"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="grid gap-3 sm:grid-cols-2">
                                    {selectedCategoryObj.lines.map((line) => (
                                        <button
                                            key={line.id}
                                            onClick={() => {
                                                setSelectedLine(line.id);
                                                setShowModuleForm(false);
                                            }}
                                            className={`text-left p-4 rounded-lg border transition-all ${selectedLine === line.id
                                                ? 'border-green-300 bg-green-50 text-green-700'
                                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                                }`}
                                        >
                                            <div className="font-medium">{line.name}</div>
                                            <div className="text-sm text-gray-600 mt-1">
                                                {line.wisModules.length} modules
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Modules Section */}
                        {selectedLineObj && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center">
                                        <FileText className="h-6 w-6 text-purple-600 mr-3" />
                                        <h2 className="text-xl font-semibold text-gray-900">
                                            {selectedLineObj.name} Modules
                                        </h2>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setEditingModule(null);
                                            setModuleForm({});
                                            setShowModuleForm(true);
                                        }}
                                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
                                    >
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add Module
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {selectedLineObj.wisModules.map((module) => (
                                        <div key={module.id} className="border border-gray-200 rounded-lg p-4">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <h3 className="font-medium text-gray-900">{module.name}</h3>
                                                    {module.sheetName && (
                                                        <p className="text-sm text-gray-600 mt-1">{module.sheetName}</p>
                                                    )}
                                                    {module.description && (
                                                        <p className="text-sm text-gray-600 mt-2 line-clamp-2">{module.description}</p>
                                                    )}
                                                    <div className="flex space-x-4 mt-2 text-xs text-gray-500">
                                                        {module.pdfLink && <span>📄 PDF</span>}
                                                        {module.videoLink && <span>🎥 Video</span>}
                                                    </div>
                                                </div>
                                                <div className="flex space-x-2 ml-4">
                                                    <button
                                                        onClick={() => editModule(module)}
                                                        className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => deleteModule(module.id)}
                                                        className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition-colors"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {selectedLineObj.wisModules.length === 0 && (
                                        <div className="text-center py-8 text-gray-500">
                                            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                            <p>No modules yet. Add one to get started.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column - Forms & Upload */}
                    <div className="space-y-6">
                        {/* User Management */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center">
                                    <Users className="h-6 w-6 text-indigo-600 mr-3" />
                                    <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">User ID</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., 87659846"
                                        value={newUserId}
                                        onChange={(e) => setNewUserId(e.target.value)}
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                    <input
                                        type="password"
                                        value={newUserPassword}
                                        onChange={(e) => setNewUserPassword(e.target.value)}
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                                    <select
                                        value={newUserRole}
                                        onChange={(e) => setNewUserRole((e.target.value as "user" | "admin"))}
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                    >
                                        <option value="user">User</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                                <button
                                    onClick={async () => {
                                        setCreatingUser(true);
                                        setMessage(null);
                                        try {
                                            const res = await fetch("/api/admin/users", {
                                                method: "POST",
                                                headers: { "Content-Type": "application/json" },
                                                body: JSON.stringify({ userId: newUserId, password: newUserPassword, role: newUserRole }),
                                            });
                                            if (!res.ok) {
                                                const j = await res.json().catch(() => ({}));
                                                throw new Error(j.error || `Create failed (${res.status})`);
                                            }
                                            setNewUserId("");
                                            setNewUserPassword("");
                                            setNewUserRole("user");
                                            setMessage("User created successfully.");
                                        } catch (error) {
                                            setMessage((error as Error).message || "Failed to create user.");
                                        } finally {
                                            setCreatingUser(false);
                                        }
                                    }}
                                    disabled={!newUserId.trim() || !newUserPassword.trim() || creatingUser}
                                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                >
                                    {creatingUser ? "Creating..." : "Create User"}
                                </button>
                            </div>
                        </div>
                        {/* Module Form */}
                        {showModuleForm && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        {editingModule ? "Edit Module" : "Add New Module"}
                                    </h2>
                                    <button
                                        onClick={() => setShowModuleForm(false)}
                                        className="text-gray-400 hover:text-gray-600 transition-colors"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Module Name *</label>
                                        <input
                                            type="text"
                                            placeholder="e.g., WIS1, WIS2"
                                            value={moduleForm.name || ""}
                                            onChange={(e) => setModuleForm(prev => ({ ...prev, name: e.target.value }))}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Sheet Name</label>
                                        <input
                                            type="text"
                                            placeholder="e.g., WIS 1 - Module Name"
                                            value={moduleForm.sheetName || ""}
                                            onChange={(e) => setModuleForm(prev => ({ ...prev, sheetName: e.target.value }))}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">PDF Document</label>
                                        <div className="flex items-center gap-3 flex-wrap">
                                            <input
                                                type="text"
                                                placeholder="Paste a PDF URL or upload below"
                                                value={moduleForm.pdfLink || ""}
                                                onChange={(e) => setModuleForm(prev => ({ ...prev, pdfLink: e.target.value }))}
                                                className="flex-1 min-w-[240px] rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                            {moduleForm.pdfLink && (
                                                <button
                                                    type="button"
                                                    onClick={() => setModuleForm(prev => ({ ...prev, pdfLink: "" }))}
                                                    className="text-sm text-gray-600 hover:text-gray-800 px-3 py-2 border rounded-lg"
                                                >
                                                    Clear
                                                </button>
                                            )}
                                            <UploadButton
                                                endpoint="pdfUploader"
                                                onClientUploadComplete={(res) => {
                                                    const url = res?.[0]?.url as string | undefined;
                                                    if (url) {
                                                        setModuleForm(prev => ({ ...prev, pdfLink: url }));
                                                        setPdfUrl(url);
                                                        setMessage("PDF uploaded successfully!");
                                                    }
                                                }}
                                                onUploadError={(error: Error) => setMessage(`PDF upload error: ${error.message}`)}
                                            />
                                        </div>
                                        {pdfUrl && (
                                            <div className="text-xs text-green-600 mt-1">PDF ready: {pdfUrl}</div>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Training Video</label>
                                        <div className="flex items-center gap-3 flex-wrap">
                                            <input
                                                type="text"
                                                placeholder="Paste a video URL or upload below"
                                                value={moduleForm.videoLink || ""}
                                                onChange={(e) => setModuleForm(prev => ({ ...prev, videoLink: e.target.value }))}
                                                className="flex-1 min-w-[240px] rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                            {moduleForm.videoLink && (
                                                <button
                                                    type="button"
                                                    onClick={() => setModuleForm(prev => ({ ...prev, videoLink: "" }))}
                                                    className="text-sm text-gray-600 hover:text-gray-800 px-3 py-2 border rounded-lg"
                                                >
                                                    Clear
                                                </button>
                                            )}
                                            <UploadButton
                                                endpoint="videoUploader"
                                                onClientUploadComplete={(res) => {
                                                    const url = res?.[0]?.url as string | undefined;
                                                    if (url) {
                                                        setModuleForm(prev => ({ ...prev, videoLink: url }));
                                                        setVideoUrl(url);
                                                        setMessage("Video uploaded successfully!");
                                                    }
                                                }}
                                                onUploadError={(error: Error) => setMessage(`Video upload error: ${error.message}`)}
                                            />
                                        </div>
                                        {videoUrl && (
                                            <div className="text-xs text-green-600 mt-1">Video ready: {videoUrl}</div>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                                        <textarea
                                            placeholder="Describe what this module covers..."
                                            value={moduleForm.description || ""}
                                            onChange={(e) => setModuleForm(prev => ({ ...prev, description: e.target.value }))}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm h-24 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={saveModule}
                                        disabled={!moduleForm.name?.trim()}
                                        className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
                                    >
                                        <Check className="h-4 w-4 mr-2" />
                                        {editingModule ? "Update Module" : "Add Module"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowModuleForm(false)}
                                        className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}