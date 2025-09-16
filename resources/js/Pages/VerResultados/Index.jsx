import { Link, Head } from "@inertiajs/react";
import Footer from "@/Components/DashBoard/Footer";
import Header from "@/Components/DashBoard/Header";
import React, { useEffect, useState } from "react";
import JSConfetti from "js-confetti";
import html2pdf from "html2pdf.js";

export default function ListarTorneos({
    auth,
    tablasGrupos,
    torneo,
    resultados,
    resultadosGoles,
    tablaJuegoLimpio,
    premiacion,
    observaciones,
}) {
    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        const daysOfWeek = [
            "Domingo",
            "Lunes",
            "Martes",
            "Miércoles",
            "Jueves",
            "Viernes",
            "Sábado",
        ];
        const months = [
            "Enero",
            "Febrero",
            "Marzo",
            "Abril",
            "Mayo",
            "Junio",
            "Julio",
            "Agosto",
            "Septiembre",
            "Octubre",
            "Noviembre",
            "Diciembre",
        ];

        const dayOfWeek = daysOfWeek[date.getUTCDay()];
        const day = date.getUTCDate();
        const month = months[date.getUTCMonth()];
        const year = date.getUTCFullYear();

        return `${dayOfWeek} ${day} ${month} de ${year}`;
    };

    const formatDateShort = (dateString) => {
        if (!dateString) return "-";
        try {
            return new Date(dateString).toLocaleDateString("es-CO", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
            });
        } catch (e) {
            return dateString;
        }
    };

    useEffect(() => {
        const jsConfetti = new JSConfetti();
        jsConfetti.addConfetti({
            emojis: [
                "⚽", // Fútbol
                "🎊", // Confeti
                "🏆", // Trofeo
                "🥇", // Medalla de oro
                "🎇", // Fuegos artificiales
                "🎉", // Party popper
                "🎈", // Globo
                "🎂", // Pastel de cumpleaños
                "🍾", // Botella de champán
                "🍻", // Choque de cervezas
                "🥳", // Cara de fiesta
                "🙌", // Manos levantadas
                "👏", // Aplausos
                "🎵", // Nota musical
                "🔥", // Fuego
                "💥", // Explosión
                "🎤", // Micrófono
                "🕺", // Hombre bailando
                "💃", // Mujer bailando
                "🎶", // Notas musicales
            ],
        });
    }, []);

    const handleDownloadPDF = () => {
        const element = document.getElementById("pdf-content");
        const opt = {
            margin: [0, 1, 1, 1],
            filename: "ResultadosTorneo.pdf",
            image: { type: "jpeg", quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: "in", format: "A2", orientation: "portrait" },
        };
        html2pdf().set(opt).from(element).save();
    };

    // Estado de filas expandibles para goleadores
    const [expandedGoleador, setExpandedGoleador] = useState({});
    const toggleGoleador = (id) =>
        setExpandedGoleador((p) => ({ ...p, [id]: !p[id] }));

    // Asegurarnos de tener un array para mapear (Inertia puede enviar objetos)
    const goleadores = resultadosGoles
        ? Array.isArray(resultadosGoles)
            ? resultadosGoles
            : Object.values(resultadosGoles)
        : [];

    return (
        <>
            <Header auth={auth}></Header>
            <Head title={`Torneo ⚽ Tabla de Grupos`} />

            <div className="flex flex-col min-h-screen mt-32">
                <div className="fixed flex items-center justify-center px-4 py-2 top-40 left-1 bg-gradient-to-br">
                    <button
                        onClick={handleDownloadPDF}
                        className="text-white bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-blue-300 shadow-lg shadow-blue-500/50 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2"
                    >
                        <i className="fa-solid fa-file-pdf"></i>
                        <span className="hidden sm:inline"> Descargar PDF</span>
                    </button>
                </div>
                <main
                    className="container flex-grow px-4 py-8 mx-auto"
                    id="pdf-content"
                >
                    <div className="text-center ">
                        <div className="flex items-center justify-center py-8">
                            {torneo && torneo[0] && torneo[0].imgBannerSuperior && (
                                <img
                                    src={`/storage/${torneo[0].imgBannerSuperior}`}
                                    alt={torneo[0].nombreTorneo}
                                    className="w-full h-auto max-w-lg"
                                />
                            )}
                        </div>
                        {torneo && torneo[0] && (
                            <h2 className="text-sm text-primary sm:text-base md:text-lg lg:text-xl xl:text-2xl 2xl:text-2xl">
                                {torneo[0].nombreTorneo} <br />
                                {new Date(
                                    torneo[0].fechaInicio
                                ).toLocaleDateString("es-CO", {
                                    month: "long",
                                    day: "numeric",
                                }) +
                                    " al " +
                                    new Date(
                                        torneo[0].fechaFin
                                    ).toLocaleDateString("es-CO", {
                                        month: "long",
                                        day: "numeric",
                                        year: "numeric",
                                    })}{" "}
                                <br />
                                {torneo[0].caracteristicas} <br />
                                Apoyo:{" "}
                                <span className="font-semibold">
                                    {torneo[0].ApoyoPrincipal}
                                </span>
                            </h2>
                        )}
                    </div>

                    {/* -- Resultados / Premiacion / Tabla de Puntos etc (sin cambios) */}
                    <h2 className="my-10 font-extrabold tracking-wide text-center uppercase text-primary">
                        <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl">
                            <i className="fa-solid fa-futbol"></i>
                            Resultados
                        </span>
                    </h2>

                    <div className="my-20 text-xs text-primary sm:text-sm md:text-base lg:text-lg xl:text-xl 2xl:text-2xl">
                        <div className="overflow-x-auto">
                            <div className="min-w-full overflow-x-auto rounded-lg shadow-md">
                                <table className="w-full text-black table-auto">
                                    <tbody>
                                        {premiacion ? (
                                            premiacion.map((premio, index) => (
                                                <tr
                                                    key={index}
                                                    className={`${
                                                        index % 2 === 0
                                                            ? "bg-gradient-to-r from-gray-100 to-gray-50"
                                                            : "bg-white"
                                                    } hover:bg-gray-200`}
                                                >
                                                    <td className="px-4 py-2 border">
                                                        {premio.categoria}
                                                    </td>
                                                    <td className="px-4 py-2 border">
                                                        {premio.resultado}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan="13"
                                                    className="px-4 py-2 text-center border"
                                                >
                                                    No hay Premiación
                                                    disponibles
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Tabla de Puntos */}
                    <h2 className="my-10 font-extrabold tracking-wide text-center uppercase text-primary">
                        <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl">
                            Tabla de Puntos 🏆
                        </span>
                    </h2>

                    <div className="my-20 text-xs text-primary sm:text-sm md:text-base lg:text-lg xl:text-xl 2xl:text-2xl">
                        <div className="overflow-x-auto">
                            <div className="min-w-full overflow-x-auto rounded-lg shadow-md">
                                <table className="w-full text-black table-auto">
                                    <thead>
                                        <tr className="text-sm font-semibold tracking-wide text-left text-white uppercase border-b border-gray-600 bg-gradient-to-r from-black to-gray-800 sm:text-base md:text-lg">
                                            <th className="px-4 py-2 font-bold text-center">
                                                #
                                            </th>
                                            <th className="px-4 py-2 font-bold text-center">
                                                Equipo
                                            </th>
                                            <th className="px-4 py-2 font-bold text-center">
                                                PJ
                                            </th>
                                            <th className="px-4 py-2 font-bold text-center">
                                                PG
                                            </th>
                                            <th className="px-4 py-2 font-bold text-center">
                                                PE
                                            </th>
                                            <th className="px-4 py-2 font-bold text-center">
                                                PP
                                            </th>
                                            <th className="px-4 py-2 font-bold text-center">
                                                GF
                                            </th>
                                            <th className="px-4 py-2 font-bold text-center">
                                                GC
                                            </th>
                                            <th className="px-4 py-2 font-bold text-center">
                                                DG
                                            </th>
                                            <th className="px-4 py-2 font-bold text-center">
                                                TA
                                            </th>
                                            <th className="px-4 py-2 font-bold text-center">
                                                TR
                                            </th>
                                            <th className="px-4 py-2 font-bold text-center">
                                                JL
                                            </th>
                                            <th className="px-4 py-2 font-bold text-center">
                                                PTS
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {resultados ? (
                                            resultados.map(
                                                (resultado, index) => (
                                                    <tr
                                                        key={index}
                                                        className={`${
                                                            index % 2 === 0
                                                                ? "bg-gradient-to-r from-gray-100 to-gray-50"
                                                                : "bg-white"
                                                        } hover:bg-gray-200`}
                                                    >
                                                        <td className="px-4 py-2 border">
                                                            {index + 1}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            <img className="inline-block w-10 h-10 mr-2" src={resultado.escudoEquipo} alt={resultado.nombreEquipo} />
                                                            {
                                                                resultado.nombreEquipo
                                                            }
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {resultado.PJ}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {resultado.PG}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {resultado.PE}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {resultado.PP}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {resultado.GF}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {resultado.GC}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {resultado.DG}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {resultado.TA}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {resultado.TR}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {resultado.JL}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {resultado.Pts}
                                                        </td>
                                                    </tr>
                                                )
                                            )
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan="13"
                                                    className="px-4 py-2 text-center border"
                                                >
                                                    No hay resultados
                                                    disponibles
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Tabla de Juego Limpio (sin cambios) */}
                    <h2 className="my-10 font-extrabold tracking-wide text-center uppercase text-primary">
                        <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl">
                            Tabla de Juego Limpio ⚽
                        </span>
                    </h2>

                    <thead>
                        <tr className="text-sm font-semibold tracking-wide text-center text-white uppercase border-b border-gray-600 bg-gradient-to-r from-green-700 to-green-500 sm:text-base md:text-lg">
                            <th className="px-4 py-2">#</th>
                            <th className="px-4 py-2">Equipo</th>
                            <th className="px-4 py-2">Jugador</th>
                            <th className="px-4 py-2">Fecha</th>
                            <th className="px-4 py-2">Amarillas 🟨</th>
                            <th className="px-4 py-2">Rojas 🟥</th>
                        </tr>
                    </thead>
                    {Object.entries(tablaJuegoLimpio).map(([fecha, jugadores]) => (
                        <div key={fecha} className="mb-6">
                            <h3 className="mb-2 text-xl font-bold text-green-700">
                                Fecha: {fecha}
                            </h3>
                            <table className="min-w-full border border-gray-300">
                                <thead className="text-white bg-green-600">
                                    <tr>
                                        <th className="px-4 py-2">Jugador</th>
                                        <th className="px-4 py-2">Equipo</th>
                                        <th className="px-4 py-2">Amarillas 🟨</th>
                                        <th className="px-4 py-2">Rojas 🟥</th>
                                        <th className="px-4 py-2">Estado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {jugadores.map((jugador, index) => (
                                        <tr key={index} className="text-center border-b">
                                            <td className="px-4 py-2">{jugador.jugadorNombre}</td>
                                            <td className="px-4 py-2">{jugador.nombreEquipo}</td>
                                            <td className="px-4 py-2 font-bold text-yellow-600">
                                                {jugador.tarjetas_amarillas}
                                            </td>
                                            <td className="px-4 py-2 font-bold text-red-600">
                                                {jugador.tarjetas_rojas}
                                            </td>
                                            <td className="px-4 py-2">
                                                {jugador.suspendido ? (
                                                    <span className="font-bold text-red-600">{jugador.motivo}</span>
                                                ) : (
                                                    <span className="font-semibold text-green-600">Disponible</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ))}

                    {/* Observaciones (sin cambios) */}
                    <h2 className="my-10 font-extrabold tracking-wide text-center uppercase text-primary">
                        <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl">
                            Observaciones 📋
                        </span>
                    </h2>

                    <div className="my-20 text-xs text-primary sm:text-sm md:text-base lg:text-lg xl:text-xl 2xl:text-2xl">
                        <div className="overflow-x-auto">
                            <div className="min-w-full overflow-x-auto bg-white rounded-lg shadow-md">
                                <table className="w-full text-black table-auto">
                                    <thead>
                                        <tr className="text-sm font-semibold tracking-wide text-left text-white uppercase border-b border-gray-600 bg-gradient-to-r from-black to-gray-800 sm:text-base md:text-lg">
                                            <th className="px-4 py-2">#</th>
                                            <th className="px-4 py-2">
                                                Equipo⚽
                                            </th>
                                            <th className="px-4 py-2">
                                                Fecha📅
                                            </th>
                                            <th className="px-4 py-2">
                                                observaciones👀
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {observaciones ? (
                                            observaciones.map(
                                                (observacion, index) => (
                                                    <tr
                                                        key={index}
                                                        className={`${
                                                            index % 2 === 0
                                                                ? "bg-gradient-to-r from-gray-100 to-gray-50"
                                                                : "bg-white"
                                                        } hover:bg-gray-200`}
                                                    >
                                                        <td className="px-4 py-2 border">
                                                            {index + 1}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {
                                                                observacion.nombreEquipo
                                                            }
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {formatDate(
                                                                observacion.fechaPartido
                                                            )}{" "}
                                                        </td>
                                                        <td className="px-4 py-2 border">
                                                            {
                                                                observacion.observaciones
                                                            }
                                                        </td>
                                                    </tr>
                                                )
                                            )
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan="13"
                                                    className="px-4 py-2 text-center border"
                                                >
                                                    No hay resultados
                                                    Observaciones
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* --- NUEVA SECCIÓN: Tabla de Goles mejorada --- */}
                    <h2 className="my-10 font-extrabold tracking-wide text-center uppercase text-primary">
                        <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl">
                            Tabla de Goles ⚽
                        </span>
                    </h2>

                    <div className="my-20 text-xs text-primary sm:text-sm md:text-base lg:text-lg xl:text-xl 2xl:text-2xl">
                        <div className="overflow-x-auto">
                            <div className="min-w-full overflow-x-auto bg-white rounded-lg shadow-md">
                                <table className="w-full text-black table-auto">
                                    <thead>
                                        <tr className="text-sm font-semibold tracking-wide text-left text-white uppercase border-b border-gray-600 bg-gradient-to-r from-black to-gray-800 sm:text-base md:text-lg">
                                            <th className="px-4 py-2">#</th>
                                            <th className="px-4 py-2">Equipo</th>
                                            <th className="px-4 py-2">Jugador</th>
                                            <th className="px-4 py-2">Goles</th>
                                            <th className="px-4 py-2">Primer Gol</th>
                                            <th className="px-4 py-2">Último Gol</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {goleadores.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="px-4 py-2 text-center border">
                                                    No hay resultados disponibles
                                                </td>
                                            </tr>
                                        ) : (
                                            goleadores.map((resultado, index) => (
                                                <React.Fragment key={resultado.jugador_id ?? index}>
                                                    <tr
                                                        className={`${
                                                            index % 2 === 0 ? "bg-gradient-to-r from-gray-100 to-gray-50" : "bg-white"
                                                        } hover:bg-gray-200`}
                                                    >
                                                        <td className="px-4 py-2 border">{index + 1}</td>
                                                        <td className="px-4 py-2 border">{resultado.nombreEquipo}</td>
                                                        <td className="px-4 py-2 border">
                                                            <button onClick={() => toggleGoleador(resultado.jugador_id)} className="font-semibold underline">
                                                                {resultado.nombreCompleto}
                                                            </button>
                                                        </td>
                                                        <td className="px-4 py-2 border">{resultado.goles ?? 0}</td>
                                                        <td className="px-4 py-2 border">{resultado.primera_fecha ? formatDateShort(resultado.primera_fecha) : "-"}</td>
                                                        <td className="px-4 py-2 border">{resultado.ultima_fecha ? formatDateShort(resultado.ultima_fecha) : "-"}</td>
                                                    </tr>

                                                    {expandedGoleador[resultado.jugador_id] && (
                                                        <tr>
                                                            <td colSpan="6" className="px-4 py-2 bg-gray-50">
                                                                <div className="p-4">
                                                                    <h4 className="mb-2 font-semibold">Detalle por partido</h4>

                                                                    <div className="overflow-x-auto">
                                                                        <table className="w-full text-sm">
                                                                            <thead>
                                                                                <tr className="text-left">
                                                                                    <th className="px-2">Fecha</th>
                                                                                    <th className="px-2">Goles</th>
                                                                                    <th className="px-2">Lugar / Obs.</th>
                                                                                </tr>
                                                                            </thead>
                                                                            <tbody>
                                                                                {resultado.partidos && resultado.partidos.length > 0 ? (
                                                                                    resultado.partidos.map((p) => (
                                                                                        <tr key={p.partido_id} className="border-t">
                                                                                            <td className="px-2 py-1">{p.FechaPartido ? formatDateShort(p.FechaPartido) : "-"}</td>
                                                                                            <td className="px-2 py-1">{p.goles_en_partido}</td>
                                                                                            <td className="px-2 py-1">{p.fk_lugarPartido ?? p.observaciones ?? "-"}</td>
                                                                                        </tr>
                                                                                    ))
                                                                                ) : (
                                                                                    <tr>
                                                                                        <td colSpan="3" className="px-2 py-1">No hay detalle de partidos</td>
                                                                                    </tr>
                                                                                )}
                                                                            </tbody>
                                                                        </table>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </React.Fragment>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-center py-8">
                        {torneo && torneo[0] && torneo[0].imgBannerInferiorIz && (
                            <img
                                src={`/storage/${torneo[0].imgBannerInferiorIz}`}
                                alt={torneo[0].nombreTorneo}
                                className="w-1/6 h-auto mr-4 md:w-1/12"
                            />
                        )}
                        <div className="mx-4 text-sm text-center text-primary sm:text-base md:text-lg lg:text-xl xl:text-2xl 2xl:text-2xl">
                            {torneo && torneo[0] && torneo[0].Aval}
                        </div>
                        {torneo && torneo[0] && torneo[0].imgBannerInferiorDe && (
                            <img
                                src={`/storage/${torneo[0].imgBannerInferiorDe}`}
                                alt={torneo[0].nombreTorneo}
                                className="w-1/6 h-auto ml-4 md:w-1/12"
                            />
                        )}
                    </div>
                </main>
            </div>

            <Footer></Footer>
            <style>{`
        @media (prefers-color-scheme: dark) {
          .dark\\:bg-dots-lighter {
            background-image: url("data:image/svg+xml,%3Csvg width='30' height='30' viewBox='0 0 30 30' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1.22676 0C1.91374 0 2.45351 0.539773 2.45351 1.22676C2.45351 1.91374 1.91374 2.45351 1.22676 2.45351C0.539773 2.45351 0 1.91374 0 1.22676C0 0.539773 0.539773 0 1.22676 0Z' fill='rgba(255,255,255,0.07)'/%3E%3C/svg%3E");
          }
        }
        html {
          font-family: 'Onest Variable', system-ui, sans-serif;
          background: #D5D5D5;
        }
        h1 {
          font-size: 3.5em;
          font-weight: 700;
          line-height: 1.2;
          margin-bottom: 1em;
          color: green;
          font-family: 'Onest Variable', system-ui, sans-serif;
        }
        h3 {
          font-weight: 700;
          line-height: 1.2;
          margin-bottom: 1em;
          color: green;
          font-family: 'Onest Variable', system-ui, sans-serif;
        }
        p {
          color: rgba(255, 255, 255, 0.9);
          line-height: 1.4;
          margin-bottom: 1em;
          font-weight: 100;
          font-size: 1em;
          letter-spacing: 0.5px;
          font-family: 'Onest Variable', system-ui, sans-serif;
        }
        p strong {
          color: green;
          font-weight: 700;
          font-family: 'Onest Variable', system-ui, sans-serif;
        }
        @media (max-width: 768px) {
          h1 {
            font-size: 2.5em;
          }
        }
        @media (max-width: 576px) {
          h1 {
            font-size: 2em;
          }
        }
      `}</style>
        </>
    );
}
