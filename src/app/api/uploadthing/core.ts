import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

const f = createUploadthing();

// Replace with your real auth
const auth = async () => ({ id: "fakeId" as string | null });

// FileRouter for your app, can contain multiple FileRoutes
export const ourFileRouter = {
    // Define as many FileRoutes as you like, each with a unique routeSlug
    imageUploader: f({
        image: {
            /**
             * For full list of options and defaults, see the File Route API reference
             * @see https://docs.uploadthing.com/file-routes#route-config
             */
            maxFileSize: "4MB",
            maxFileCount: 1,
        },
    })
        // Set permissions and file types for this FileRoute
        .middleware(async () => {
            // This code runs on your server before upload
            const user = await auth();
            // If you throw, the user will not be able to upload
            if (!user) throw new UploadThingError("Unauthorized");
            // Whatever is returned here is accessible in onUploadComplete as `metadata`
            return { userId: user.id };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            // This code RUNS ON YOUR SERVER after upload
            console.log("Upload complete for userId:", metadata.userId);
            // Depending on version, available properties can be `url` or `ufsUrl`
            // Prefer `url` if present
            console.log("file url", file.url ?? (file as unknown as { ufsUrl?: string }).ufsUrl);
            // !!! Whatever is returned here is sent to the clientside `onClientUploadComplete` callback
            return { uploadedBy: metadata.userId };
        }),
    // Video uploader route to allow uploading training module videos
    videoUploader: f({
        video: {
            maxFileSize: "1GB",
            maxFileCount: 1,
        },
    })
        .middleware(async () => {
            const user = await auth();
            if (!user) throw new UploadThingError("Unauthorized");
            return { userId: user.id };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Video upload complete for userId:", metadata.userId);
            console.log("video url", file.url ?? (file as unknown as { ufsUrl?: string }).ufsUrl);
            return { uploadedBy: metadata.userId };
        }),
    // PDF uploader route for WIS documents (PDF only)
    pdfUploader: f({
        blob: {
            maxFileSize: "32MB",
            maxFileCount: 1,
        },
    })
        .middleware(async () => {
            const user = await auth();
            if (!user) throw new UploadThingError("Unauthorized");
            return { userId: user.id };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            const url = file.url ?? (file as unknown as { ufsUrl?: string }).ufsUrl;
            const fileName = (file as unknown as { name?: string }).name ?? "";
            const fileType = (file as unknown as { type?: string }).type ?? "";
            if (!(fileName.toLowerCase().endsWith(".pdf") || fileType === "application/pdf")) {
                console.warn("Uploaded non-PDF through pdfUploader route", { fileName, fileType });
            }
            console.log("PDF upload complete for userId:", metadata.userId);
            console.log("pdf url", url);
            return { uploadedBy: metadata.userId };
        }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
