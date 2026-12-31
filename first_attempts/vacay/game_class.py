"""
Main game loop and basic persistence
"""
import random
from dataclasses import dataclass

from vacay.worlds import cities


@dataclass
class Player:
    # money to spend on travel
    money: int = 1000

    # no one gets out alive
    alive: bool = True

    # Per month
    disposable_income: int = 500

    leave_days: int = 15


class Game:
    def __init__(self):
        self.player = Player()
        self.world = cities

    def go(self):
        """Take vacations until the player stops or can't afford the next one."""
        city = random.choice(self.world)
        while True:
            self.visit(city)

            city = random.choice(self.world)
            print(f"Next time, go to {city['name']}")
            if self.player.money < self.most_expensive_trip(city):
                print("But you can't afford it. Time to go home.")
                return
            if input("Do you want to play again? (y/n) ").strip().lower() != "y":
                return

    def visit(self, city):
        """Spend one night in a city and pay for it. Returns the amount spent."""
        hotel = random.choice(city["hotels"])
        # sample, not choice twice, so lunch and dinner are different places
        lunch, dinner = random.sample(city["restaurants"], 2)

        print(f"You are going to {city['name']}, {city['state']}")
        print(f"Sleeping at {hotel['name']} (${hotel['price']})")
        print(f"Lunch at {lunch['name']} (${lunch['price']})")
        print(f"Dinner at {dinner['name']} (${dinner['price']})")

        spent = self.cost(hotel, [lunch, dinner])
        self.player.money -= spent
        print(f"You spent ${spent} and have ${self.player.money} left")
        print()
        return spent

    @staticmethod
    def cost(hotel, restaurants):
        return hotel["price"] + sum(restaurant["price"] for restaurant in restaurants)

    @staticmethod
    def most_expensive_trip(city):
        """The most a visit can cost, so a trip never leaves the player in debt."""
        meals = sorted(restaurant["price"] for restaurant in city["restaurants"])
        return max(hotel["price"] for hotel in city["hotels"]) + sum(meals[-2:])
