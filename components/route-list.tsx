import { MethodBadge } from "@/components/method-badge";

const routes = [
  { method: "GET", path: "/api/health", access: "Anyone" },
  { method: "GET", path: "/api/notes", access: "Signed in" },
  { method: "POST", path: "/api/notes", access: "Signed in" },
  { method: "GET", path: "/api/notes/[id]", access: "The note's owner" },
];

export function RouteList() {
  return (
    <ul>
      {routes.map(({ method, path, access }) => (
        <li key={`${method} ${path}`}>
          <MethodBadge method={method} /> {path}: {access}
        </li>
      ))}
    </ul>
  );
}
