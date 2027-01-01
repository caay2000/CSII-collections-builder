using System.Collections.Generic;
using System.Linq;
using BuildingCollections.Core;
using Xunit;

namespace BuildingCollections.Tests
{
    public class CurbChainsTests
    {
        static List<Pt> Line(params double[] xy)
        {
            var pts = new List<Pt>();
            for (int i = 0; i < xy.Length; i += 2)
            {
                pts.Add(new Pt(xy[i], xy[i + 1]));
            }

            return pts;
        }

        [Fact]
        public void Pieces_that_touch_end_to_start_become_one_chain()
        {
            var chains = CurbChains.Join(new[] { Line(0, 0, 10, 0), Line(10, 0, 20, 0) });
            var chain = Assert.Single(chains);
            Assert.Equal(3, chain.Count);
            Assert.Equal(20, chain.Last().X);
        }

        [Fact]
        public void A_reversed_piece_is_flipped_to_continue_the_chain()
        {
            var chains = CurbChains.Join(new[] { Line(0, 0, 10, 0), Line(20, 0, 10, 0) });
            var chain = Assert.Single(chains);
            Assert.Equal(new[] { 0.0, 10.0, 20.0 }, chain.Select(p => p.X).ToArray());
        }

        [Fact]
        public void The_chain_grows_from_a_middle_piece_in_both_directions()
        {
            var chains = CurbChains.Join(new[] { Line(10, 0, 20, 0), Line(0, 0, 10, 0), Line(20, 0, 30, 0) });
            var chain = Assert.Single(chains);
            Assert.Equal(4, chain.Count);
            Assert.Equal(0, chain.Min(p => p.X));
            Assert.Equal(30, chain.Max(p => p.X));
        }

        [Fact]
        public void Pieces_further_apart_than_the_tolerance_stay_separate()
        {
            Assert.Equal(2, CurbChains.Join(new[] { Line(0, 0, 10, 0), Line(11, 0, 20, 0) }).Count);
        }

        [Fact]
        public void At_a_fork_the_straighter_continuation_wins()
        {
            var chains = CurbChains.Join(new[] { Line(0, 0, 10, 0), Line(10, 0, 20, 10), Line(10, 0, 20, 1) });
            Assert.Equal(2, chains.Count);
            var main = chains.First(c => c.Any(p => p.X == 0));
            Assert.Equal(20, main.Last().X);
            Assert.Equal(1, main.Last().Y);
        }

        [Fact]
        public void A_polygon_side_follows_the_curb_around_a_junction_corner()
        {
            var corner = new List<Pt> { new Pt(100, 0), new Pt(104, 1), new Pt(107, 3), new Pt(109, 6), new Pt(110, 10) };
            var eastWest = Line(0, 0, 100, 0);
            var northSouth = Line(110, 10, 110, 100);
            var curbs = CurbChains.Join(new[] { eastWest, corner, northSouth });
            Assert.Single(curbs);

            CurbSnap.TrySnap(curbs, new Pt(60, 1), 6, out var a);
            CurbSnap.TrySnap(curbs, new Pt(111, 70), 6, out var b);
            Assert.Equal(0, a.Curb);
            Assert.Equal(0, b.Curb);

            var verts = new List<Pt> { a.Point, b.Point, new Pt(200, 70), new Pt(200, 1) };
            CurbSnap.Sides(verts, new[] { 0, 0, -1, -1 }, new[] { a.Arc, b.Arc, 0, 0 }, curbs, 1.5, out var sides, out var frontage);
            var side = sides.First(s => s.Count > 2);
            Assert.Contains(side, p => p.X == 107 && p.Y == 3);
            Assert.True(frontage.Contains(true));
        }

        [Fact]
        public void Degenerate_pieces_are_ignored_and_do_not_win_a_fork()
        {
            var chains = CurbChains.Join(new[] { Line(0, 0, 10, 0), Line(10, 0, 10, 0, 10, 0), Line(10, 0, 20, 0), Line(5, 5) });
            Assert.Equal(1, chains.Count(c => c.Count > 2));
            Assert.Equal(20, chains.First(c => c.Count > 2).Max(p => p.X));
        }

        [Fact]
        public void Thousands_of_pieces_join_quickly()
        {
            var pieces = new List<List<Pt>>();
            for (int i = 0; i < 6000; i++)
            {
                pieces.Add(Line(i * 5.0, 0, (i + 1) * 5.0, 0));
            }

            var watch = System.Diagnostics.Stopwatch.StartNew();
            var chains = CurbChains.Join(pieces);
            watch.Stop();
            Assert.Single(chains);
            Assert.Equal(6001, chains[0].Count);
            Assert.True(watch.ElapsedMilliseconds < 1000);
        }

        [Fact]
        public void Pieces_a_tolerance_apart_across_a_cell_border_still_join()
        {
            var chains = CurbChains.Join(new[] { Line(0, 0, 9.9, 0), Line(10.1, 0, 20, 0) }, 0.3);
            Assert.Single(chains);
        }
    }
}
