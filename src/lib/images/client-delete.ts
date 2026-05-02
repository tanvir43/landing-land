/**
 * Delete a stored tenant image (Cloudinary + DB). Fire-and-forget safe.
 */
export async function deleteTenantImageClient(imageId: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/tenant-images/${encodeURIComponent(imageId)}`, {
      method: "DELETE",
      credentials: "include",
    });
    return res.ok;
  } catch {
    return false;
  }
}
