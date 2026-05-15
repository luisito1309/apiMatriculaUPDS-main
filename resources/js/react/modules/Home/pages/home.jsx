import React from 'react';

export default function Home() {
    return (
        /* El contenedor principal debe tener flex-1 para empujar el footer hacia abajo */
        <main>

            <section className="bg-[#0f111a] border border-gray-800 rounded-3xl p-6 md:p-10 shadow-2xl">
                <header className="mb-8">
                    <h1 className="text-white text-2xl md:text-3xl font-bold">
                        Panel de Control
                    </h1>
                    <p className="text-gray-500 mt-2">
                        Bienvenido, aquí tienes un resumen de la actividad académica.
                    </p>
                </header>

                {/* Espacio para el contenido real: Gráficos, Tablas, etc. */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="h-32 bg-[#161925] rounded-2xl border border-gray-800 flex items-center justify-center text-gray-400">
                        Estadísticas de Alumnos
                    </div>
                    <div className="h-32 bg-[#161925] rounded-2xl border border-gray-800 flex items-center justify-center text-gray-400">
                        Cursos Activos
                    </div>
                    <div className="h-32 bg-[#161925] rounded-2xl border border-gray-800 flex items-center justify-center text-gray-400">
                        Notificaciones Enviadas
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="h-32 bg-[#161925] rounded-2xl border border-gray-800 flex items-center justify-center text-gray-400">
                        Estadísticas de Alumnos
                    </div>
                    <div className="h-32 bg-[#161925] rounded-2xl border border-gray-800 flex items-center justify-center text-gray-400">
                        Cursos Activos
                    </div>
                    <div className="h-32 bg-[#161925] rounded-2xl border border-gray-800 flex items-center justify-center text-gray-400">
                        Notificaciones Enviadas
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="h-32 bg-[#161925] rounded-2xl border border-gray-800 flex items-center justify-center text-gray-400">
                        Estadísticas de Alumnos
                    </div>
                    <div className="h-32 bg-[#161925] rounded-2xl border border-gray-800 flex items-center justify-center text-gray-400">
                        Cursos Activos
                    </div>
                    <div className="h-32 bg-[#161925] rounded-2xl border border-gray-800 flex items-center justify-center text-gray-400">
                        Notificaciones Enviadas
                    </div>
                </div>
            </section>

        </main>
    );
}