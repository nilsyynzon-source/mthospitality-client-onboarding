export function AdminBanner({ propertyName }) {
  return (
    <div className="admin-banner">
      <span>
        Viewing as admin — this is {propertyName ? `${propertyName}'s` : "the"} owner page.
      </span>
      <a href="/admin/">Back to /admin/</a>
    </div>
  );
}
