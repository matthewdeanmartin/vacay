"""
General idea- a game that plays like a lotto game- not a lot of input. You can run many games in parallel,
the state of the game is *you*, i.e. your own wallet, etc.

Run with: python -m vacay.main
"""
from vacay.game_class import Game


def main():
    Game().go()


if __name__ == "__main__":
    main()
