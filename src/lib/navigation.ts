export function primarySection(path: string) {
  if (["/notes", "/study"].includes(path)) return "/study";
  if (["/english", "/interview", "/placement"].includes(path)) return "/placement";
  return path;
}
