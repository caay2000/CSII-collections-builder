using System;
using System.Collections.Generic;

namespace BuildingCollections.Core
{
    public static class CurbChains
    {
        public const double DefaultTolerance = 0.3;

        public static List<List<Pt>> Join(IReadOnlyList<List<Pt>> pieces, double tolerance = DefaultTolerance)
        {
            var chains = new List<List<Pt>>();
            var used = new bool[pieces.Count];
            for (int i = 0; i < pieces.Count; i++)
            {
                if (used[i] || pieces[i].Count < 2)
                {
                    continue;
                }

                used[i] = true;
                var chain = new List<Pt>(pieces[i]);
                Extend(chain, pieces, used, tolerance);
                chain.Reverse();
                Extend(chain, pieces, used, tolerance);
                chain.Reverse();
                chains.Add(chain);
            }

            return chains;
        }

        static void Extend(List<Pt> chain, IReadOnlyList<List<Pt>> pieces, bool[] used, double tolerance)
        {
            while (true)
            {
                var tail = chain[chain.Count - 1];
                var heading = Heading(chain);
                int best = -1;
                bool bestFromStart = false;
                double bestTurn = double.MaxValue;
                for (int k = 0; k < pieces.Count; k++)
                {
                    var piece = pieces[k];
                    if (used[k] || piece.Count < 2)
                    {
                        continue;
                    }

                    foreach (bool fromStart in new[] { true, false })
                    {
                        var end = fromStart ? piece[0] : piece[piece.Count - 1];
                        if (Distance(end, tail) > tolerance)
                        {
                            continue;
                        }

                        var next = fromStart ? piece[1] : piece[piece.Count - 2];
                        double turn = Turn(heading, next - end);
                        if (turn < bestTurn)
                        {
                            bestTurn = turn;
                            best = k;
                            bestFromStart = fromStart;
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
