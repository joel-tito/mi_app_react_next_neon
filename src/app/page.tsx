import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center p-6">
      <h1 className="text-4xl font-bold text-gray-800 mb-4">
        Mi Aplicación
      </h1>
      <p className="text-gray-500 mb-8 max-w-md">
        Gestión de usuarios con Next.js, TypeScript y Neon PostgreSQL
      </p>
      <Link
        href="/usuarios"
        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg text-lg font-medium transition-colors"
      >
        Ir a Usuarios
      </Link>
    </div>
  );
}