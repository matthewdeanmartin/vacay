"""Run with: uv run --no-project --with-requirements requirements.txt python -m unittest"""
import contextlib
import io
import unittest
from unittest.mock import patch

from vacay import another_chatgpt_version, chat_gpt_version
from vacay.game_class import Game
from vacay.render import Render


def play(game, answers):
    """Run a game with canned answers and return what it printed."""
    out = io.StringIO()
    with patch("builtins.input", side_effect=answers), contextlib.redirect_stdout(out):
        game()
    return out.getvalue()


class GameTest(unittest.TestCase):
    def test_stops_when_asked(self):
        game = Game()
        out = play(game.go, ["n"])
        self.assertIn("Sleeping at", out)
        self.assertNotIn("{0}", out)
        self.assertLess(game.player.money, 1000)

    def test_never_goes_into_debt(self):
        for _ in range(200):
            game = Game()
            self.assertIn("can't afford", play(game.go, ["y"] * 20))
            self.assertGreaterEqual(game.player.money, 0)


class ChatGptVersionTest(unittest.TestCase):
    def test_try_again_then_keep(self):
        out = play(chat_gpt_version.main, ["huh?", "try again", "keep"])
        self.assertIn("maximum possible score was 15", out)
        self.assertIn("rejected 1 vacations out of 125", out)

    def test_runs_out_of_vacations(self):
        out = play(chat_gpt_version.main, ["try again"] * 124)
        self.assertIn("rejected 124 vacations out of 125", out)


class AnotherChatGptVersionTest(unittest.TestCase):
    def test_many_rejections(self):
        # 2000 used to hit the recursion limit
        out = play(another_chatgpt_version.play_game, ["n"] * 2000 + ["oops", "y"])
        self.assertEqual(out.count("Score:"), 2001)
        self.assertIn("You chose to keep your vacation!", out)


class RenderTest(unittest.TestCase):
    def test_results(self):
        out = Render().results({
            "events": [{"description": "Burnt food", "cost": 50, "joy": -75}],
            "net": -125,
            "current": 9875,
        })
        self.assertIn("Burnt food. Cost $50. Joy $-75", out)
        self.assertIn("net of $9875", out)


if __name__ == "__main__":
    unittest.main()
