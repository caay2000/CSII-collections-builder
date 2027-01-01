using System;
using System.Collections.Generic;

namespace BuildingCollections.Core
{
    public static class CurbChains
    {
        public const double DefaultTolerance = 0.3;

        public static List<List<Pt>> Join(IReadOnlyList<List<Pt>> pieces, double tolerance = DefaultTolerance)
        {
            var ends = new Dictionary<(long, long), List<(int piece, bool fromStart)>>();
            for (int k = 0; k < pieces.Count; k++)
            {
                if (!Usable(pieces[k]))
                {
                    continue;
                }

                AddEnd(ends, pieces[k][0], k, true, tolerance);
                AddEnd(ends, pieces[k][pieces[k].Count - 1], k, false, tolerance);
            }

            var chains = new List<List<Pt>>();
            var used = new bool[pieces.Count];
            for (int i = 0; i < pieces.Count; i++)
            {
                if (used[i] || !Usable(pieces[i]))
                {
                    continue;
                }

                used[i] = true;
                var chain = new List<Pt>(pieces[i]);
                Extend(chain, pieces, ends, used, tolerance);
                chain.Reverse();
                Extend(chain, pieces, ends, used, tolerance);
                chain.Reverse();
                chains.Add(chain);
            }

            return chains;
        }

        static bool Usable(List<Pt> piece) => piece.Count >= 2 && FirstDistinct(piece, true) >= 0 && FirstDistinct(piece, false) >= 0;

        static int FirstDistinct(List<Pt> piece, bool fromStart)
        {
            var end = fromStart ? piece[0] : piece[piece.Count - 1];
            for (int n = 1; n < piece.Count; n++)
            {
                int i = fromStart ? n : piece.Count - 1 - n;
                var d = piece[i] - end;
                if (Pt.Dot(d, d) > 1e-9)
                {
                    return i;
                }
            }

            return -1;
        }

        static (long, long) Cell(Pt p, double tolerance) => ((long)Math.Floor(p.X / tolerance), (long)Math.Floor(p.Y / tolerance));

        static void AddEnd(Dictionary<(long, long), List<(int piece, bool fromStart)>> ends, Pt p, int piece, bool fromStart, double tolerance)
        {
            var key = Cell(p, tolerance);
            if (!ends.TryGetValue(key, out var list))
            {
                ends[key] = list = new List<(int, bool)>();
            }

            list.Add((piece, fromStart));
        }

        static void Extend(List<Pt> chain, IReadOnlyList<List<Pt>> pieces, Dictionary<(long, long), List<(int piece, bool fromStart)>> ends, bool[] used, double tolerance)
        {
            while (true)
            {
                var tail = chain[chain.Count - 1];
                var heading = Heading(chain);
                var (cx, cy) = Cell(tail, tolerance);
                int best = -1;
                bool bestFromStart = false;
                double bestTurn = double.MaxValue;
                for (long dx = -1; dx <= 1; dx++)
                {
                    for (long dy = -1; dy <= 1; dy++)
                    {
                        if (!ends.TryGetValue((cx + dx, cy + dy), out var list))
                        {
                            continue;
                        }

                        foreach (var (k, fromStart) in list)
                        {
                            var piece = pieces[k];
                            if (used[k])
                            {
                                continue;
                            }

                            var end = fromStart ? piece[0] : piece[piece.Count - 1];
                            if (Distance(end, tail) > tolerance)
                            {
                                continue;
                            }

                            var next = piece[FirstDistinct(piece, fromStart)];
                            double turn = Turn(heading, next - end);
                            if (turn < bestTurn)
                            {
                                bestTurn = turn;
                                best = k;
                                bestFromStart = fromStart;
                            }
                        }
                    }
                }

                if (best < 0)
                {
                    return;
                }

                used[best] = true;
                var joined = pieces[best];
                if (bestFromStart)
                {
                    for (int i = 1; i < joined.Count; i++)
                    {
                        chain.Add(joined[i]);
                    }
                }
                else
                {
                    for (int i = joined.Count - 2; i >= 0; i--)
                    {
                        chain.Add(joined[i]);
                    }
                }
            }
        }

        static Pt Heading(List<Pt> chain)
        {
            var tail = chain[chain.Count - 1];
            for (int i = chain.Count - 2; i >= 0; i--)
            {
                var d = tail - chain[i];
                if (Pt.Dot(d, d) > 1e-9)
                {
                    return d;
                }
            }

            return new Pt(0, 0);
        }

        static double Turn(Pt from, Pt to)
        {
            double a = Math.Sqrt(Pt.Dot(from, from)), b = Math.Sqrt(Pt.Dot(to, to));
            if (a < 1e-9 || b < 1e-9)
            {
                return 0;
            }

            double cos = Math.Max(-1, Math.Min(1, Pt.Dot(from, to) / (a * b)));
            return Math.Acos(cos);
        }

        static double Distance(Pt a, Pt b)
        {
            var d = a - b;
            return Math.Sqrt(Pt.Dot(d, d));
        }
    }
}
