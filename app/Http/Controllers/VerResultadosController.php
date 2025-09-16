<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\torneo;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class VerResultadosController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'torneo_id' => 'required|integer|exists:torneo,id',
        ]);
    
        $torneo_id = $request->input('torneo_id');
    
        $torneo = torneo::where('id', $torneo_id)
            ->select('torneo.nombreTorneo','torneo.cantidadGrupos','torneo.cantidadEquiposParticipantes',
            'torneo.imgBannerSuperior',
            'torneo.imgBannerInferiorIz',
            'torneo.imgBannerInferiorDe',
            'torneo.fechaInicio',
            'torneo.fechaFin',
            'torneo.caracteristicas',
            'torneo.ApoyoPrincipal',
            'torneo.Aval',)
            ->get();
          
        $premiacion = DB::table('resultados as r')
            ->join('torneo as t', 'r.fk_torneo', '=', 't.id')
            ->where('t.id', $torneo_id)
            ->select('r.categoria', 'r.resultado')
            ->orderby('r.id')
            ->get();
        //dd($premiacion);
    
$resultados = DB::table('resultados_partidos as rs')
    ->join('jugadores as j', 'rs.fk_jugador_id', '=', 'j.id')
    ->join('equipos as e', 'j.fk_equipo', '=', 'e.id')
    ->join('resultado_sorteos as rso', 'e.id', '=', 'rso.fk_equipo')
    ->join('torneo as t', 'rso.fk_torneo', '=', 't.id')
    ->where('t.id', $torneo_id)
    ->select(
        DB::raw('COUNT(DISTINCT rs.fk_programaciones_faces_id) as PJ'),
        'e.nombreEquipo','e.escudoEquipo',
        DB::raw('(
            SELECT COUNT(*) 
            FROM (
                SELECT rp.fk_programaciones_faces_id, j.fk_equipo, SUM(rp.goles) as goles_equipo
                FROM resultados_partidos rp 
                JOIN jugadores j ON rp.fk_jugador_id = j.id 
                GROUP BY rp.fk_programaciones_faces_id, j.fk_equipo
            ) as sub
            WHERE sub.fk_equipo = e.id
              AND sub.goles_equipo >
                  (
                    SELECT SUM(rp2.goles)
                    FROM resultados_partidos rp2
                    JOIN jugadores j2 ON rp2.fk_jugador_id = j2.id
                    WHERE rp2.fk_programaciones_faces_id = sub.fk_programaciones_faces_id
                      AND j2.fk_equipo != e.id
                  )
        ) as PG'),
        DB::raw('(
            SELECT COUNT(*) 
            FROM (
                SELECT rp.fk_programaciones_faces_id, j.fk_equipo, SUM(rp.goles) as goles_equipo
                FROM resultados_partidos rp 
                JOIN jugadores j ON rp.fk_jugador_id = j.id 
                GROUP BY rp.fk_programaciones_faces_id, j.fk_equipo
            ) as sub
            WHERE sub.fk_equipo = e.id
              AND sub.goles_equipo =
                  (
                    SELECT SUM(rp2.goles)
                    FROM resultados_partidos rp2
                    JOIN jugadores j2 ON rp2.fk_jugador_id = j2.id
                    WHERE rp2.fk_programaciones_faces_id = sub.fk_programaciones_faces_id
                      AND j2.fk_equipo != e.id
                  )
        ) as PE'),
        DB::raw('(
            SELECT COUNT(*) 
            FROM (
                SELECT rp.fk_programaciones_faces_id, j.fk_equipo, SUM(rp.goles) as goles_equipo
                FROM resultados_partidos rp 
                JOIN jugadores j ON rp.fk_jugador_id = j.id 
                GROUP BY rp.fk_programaciones_faces_id, j.fk_equipo
            ) as sub
            WHERE sub.fk_equipo = e.id
              AND sub.goles_equipo <
                  (
                    SELECT SUM(rp2.goles)
                    FROM resultados_partidos rp2
                    JOIN jugadores j2 ON rp2.fk_jugador_id = j2.id
                    WHERE rp2.fk_programaciones_faces_id = sub.fk_programaciones_faces_id
                      AND j2.fk_equipo != e.id
                  )
        ) as PP'),
        DB::raw('COALESCE(SUM(rs.goles), 0) as GF'),
        DB::raw('(
            SELECT SUM(rp.goles)
            FROM resultados_partidos rp
            JOIN jugadores j ON rp.fk_jugador_id = j.id
            WHERE j.fk_equipo != e.id
              AND rp.fk_programaciones_faces_id IN (
                  SELECT DISTINCT rs2.fk_programaciones_faces_id
                  FROM resultados_partidos rs2
                  JOIN jugadores j2 ON rs2.fk_jugador_id = j2.id
                  WHERE j2.fk_equipo = e.id
              )
        ) as GC'),
        DB::raw('COALESCE(SUM(rs.goles),0) - (
            SELECT SUM(rp.goles)
            FROM resultados_partidos rp
            JOIN jugadores j ON rp.fk_jugador_id = j.id
            WHERE j.fk_equipo != e.id
              AND rp.fk_programaciones_faces_id IN (
                  SELECT DISTINCT rs2.fk_programaciones_faces_id
                  FROM resultados_partidos rs2
                  JOIN jugadores j2 ON rs2.fk_jugador_id = j2.id
                  WHERE j2.fk_equipo = e.id
              )
        ) as DG'),
        DB::raw('COALESCE(SUM(rs.tarjetas_amarillas), 0) as TA'),
        DB::raw('COALESCE(SUM(rs.tarjetas_rojas), 0) as TR'),
        DB::raw('COALESCE(SUM(rs.tarjetas_amarillas)*5, 0) + COALESCE(SUM(rs.tarjetas_rojas)*10, 0) as JL'),
        DB::raw('(
            3 * (
                SELECT COUNT(*) 
                FROM (
                    SELECT rp.fk_programaciones_faces_id, j.fk_equipo, SUM(rp.goles) as goles_equipo
                    FROM resultados_partidos rp 
                    JOIN jugadores j ON rp.fk_jugador_id = j.id 
                    GROUP BY rp.fk_programaciones_faces_id, j.fk_equipo
                ) as sub
                WHERE sub.fk_equipo = e.id
                  AND sub.goles_equipo >
                      (
                        SELECT SUM(rp2.goles)
                        FROM resultados_partidos rp2
                        JOIN jugadores j2 ON rp2.fk_jugador_id = j2.id
                        WHERE rp2.fk_programaciones_faces_id = sub.fk_programaciones_faces_id
                          AND j2.fk_equipo != e.id
                      )
            )
            + 1 * (
                SELECT COUNT(*) 
                FROM (
                    SELECT rp.fk_programaciones_faces_id, j.fk_equipo, SUM(rp.goles) as goles_equipo
                    FROM resultados_partidos rp 
                    JOIN jugadores j ON rp.fk_jugador_id = j.id 
                    GROUP BY rp.fk_programaciones_faces_id, j.fk_equipo
                ) as sub
                WHERE sub.fk_equipo = e.id
                  AND sub.goles_equipo =
                      (
                        SELECT SUM(rp2.goles)
                        FROM resultados_partidos rp2
                        JOIN jugadores j2 ON rp2.fk_jugador_id = j2.id
                        WHERE rp2.fk_programaciones_faces_id = sub.fk_programaciones_faces_id
                          AND j2.fk_equipo != e.id
                      )
            )
        ) as Pts')
    )
    ->groupBy('e.id','e.nombreEquipo','e.escudoEquipo')
    ->orderBy('Pts', 'desc')
    ->orderBy('DG', 'desc')
    ->orderBy('GF', 'desc')
    ->orderBy('JL', 'asc')
    ->orderBy('e.nombreEquipo', 'asc')
    ->get();


            $resultadosGoles = DB::table('resultados_partidos as rs')
            ->join('jugadores as j', 'rs.fk_jugador_id', '=', 'j.id')
            ->join('equipos as e', 'j.fk_equipo', '=', 'e.id')
            ->join('resultado_sorteos as rso', 'e.id', '=', 'rso.fk_equipo')
            ->join('torneo as t', 'rso.fk_torneo', '=', 't.id')
            ->where('t.id', $torneo_id)
            ->select(
        'j.nombreCompleto', 
              'e.nombreEquipo', 
              DB::raw('SUM(rs.goles) as goles')
              )
            ->groupBy('j.nombreCompleto', 'e.nombreEquipo',
            )
            ->havingRaw('SUM(rs.goles) >= 1')
            ->orderBy('goles', 'desc')
            ->get();

        /** ================================
         *  5. Juego Limpio con Suspensiones
         *  ================================ */
/**
         * TABLA JUEGO LIMPIO - DETECCIÓN DE SUSPENSIONES
         */
  /**
         * Consulta para juego limpio con tarjetas
         * - Incluimos equipo, jugador, fecha y tarjetas
         * - Ordenado primero por fecha DESC (reciente primero)
         */
        $tablaJuegoLimpioRaw = DB::table('resultados_partidos as rs')
            ->join('programaciones_faces as pf', 'rs.fk_programaciones_faces_id', '=', 'pf.id')
            ->join('jugadores as j', 'rs.fk_jugador_id', '=', 'j.id')
            ->join('equipos as e', 'j.fk_equipo', '=', 'e.id')
            ->join('resultado_sorteos as rso', 'e.id', '=', 'rso.fk_equipo')
            ->join('torneo as t', 'rso.fk_torneo', '=', 't.id')
            ->where('t.id', $torneo_id)
            ->select(
                'j.id as jugador_id',
                'j.nombreCompleto as jugadorNombre',
                'e.id as equipo_id',
                'e.nombreEquipo',
                'pf.FechaPartido',
                DB::raw('rs.tarjetas_amarillas'),
                DB::raw('rs.tarjetas_rojas')
            )
            ->where(function ($query) {
                $query->where('rs.tarjetas_amarillas', '>', 0)
                      ->orWhere('rs.tarjetas_rojas', '>', 0);
            })
            ->orderBy('pf.FechaPartido', 'desc') // Más reciente primero
            ->orderBy('e.nombreEquipo', 'asc')
            ->orderBy('j.nombreCompleto', 'asc')
            ->get();

        /**
         * Estructura agrupada:
         * [
         *   '2025-09-15' => [
         *       [jugador y datos],
         *       [jugador y datos]
         *   ],
         *   '2025-09-10' => [...]
         * ]
         */
        $tablaAgrupada = [];
        foreach ($tablaJuegoLimpioRaw as $partido) {
            $fecha = $partido->FechaPartido;

            // Agrupamos por fecha
            if (!isset($tablaAgrupada[$fecha])) {
                $tablaAgrupada[$fecha] = [];
            }

            $tablaAgrupada[$fecha][] = $partido;
        }

        /**
         * Lógica para aplicar suspensiones
         */
        $suspensiones = [];
        foreach ($tablaAgrupada as $fecha => $partidos) {
            foreach ($partidos as $partido) {
                $jugadorId = $partido->jugador_id;

                // Inicializamos si el jugador no existe aún
                if (!isset($suspensiones[$jugadorId])) {
                    $suspensiones[$jugadorId] = [
                        'amarillas' => 0,
                        'suspendido' => false
                    ];
                }

                // Reseteamos por partido
                $partido->suspendido = false;
                $partido->motivo = null;

                // 1. Roja directa
                if ($partido->tarjetas_rojas > 0) {
                    $partido->suspendido = true;
                    $partido->motivo = 'Roja directa';
                    $suspensiones[$jugadorId]['amarillas'] = 0; // Reinicia
                    continue;
                }

                // 2. Dos amarillas en el mismo partido
                if ($partido->tarjetas_amarillas >= 2) {
                    $partido->suspendido = true;
                    $partido->motivo = 'Dos amarillas en el mismo partido';
                    $suspensiones[$jugadorId]['amarillas'] = 0; // Reinicia
                    continue;
                }

                // 3. Dos amarillas acumuladas en partidos distintos
                $suspensiones[$jugadorId]['amarillas'] += $partido->tarjetas_amarillas;

                if ($suspensiones[$jugadorId]['amarillas'] >= 2) {
                    $partido->suspendido = true;
                    $partido->motivo = 'Dos amarillas acumuladas en partidos diferentes';
                    $suspensiones[$jugadorId]['amarillas'] = 0; // Reinicia
                }
            }
        }

            $observaciones = DB::table('resultados_partidos as rs')
            ->join('programaciones_faces as pf', 'rs.fk_programaciones_faces_id', '=', 'pf.id')
            ->join('jugadores as j', 'rs.fk_jugador_id', '=', 'j.id')
            ->join('equipos as e', 'j.fk_equipo', '=', 'e.id')
            ->join('resultado_sorteos as rso', 'e.id', '=', 'rso.fk_equipo')
            ->join('torneo as t', 'rso.fk_torneo', '=', 't.id')
            ->where('t.id', $torneo_id)
            ->select(
           
            'e.nombreEquipo',
            'pf.fechaPartido',
            'rs.observaciones' 
            )
            ->groupBy(
            'e.nombreEquipo',
            'pf.fechaPartido',
            'rs.observaciones'
            )
            ->havingRaw('rs.observaciones IS NOT NULL')
            ->orderBy('pf.fechaPartido', 'desc')
            ->get();


    
        //dd($tablaJuegoLimpio);
        return Inertia::render('VerResultados/Index', [
            'torneo' => $torneo,
            'resultados' => $resultados,
            'resultadosGoles' => $resultadosGoles,
            'tablaJuegoLimpio' => $tablaAgrupada,
            'premiacion' => $premiacion,
            'observaciones' => $observaciones
        ]);
    }
    
 
    
    
    
    
    
    
    
    
    
    
    
    


    

    
}
