"""
Keep or reject random vacations. A rejected vacation never comes back.

Run with: python -m vacay.chat_gpt_version
"""
import itertools
import random

hotels = [("Hilton", 5), ("Marriott", 4), ("Hyatt", 3), ("Holiday Inn", 2), ("Motel 6", 1)]
restaurants = [("Olive Garden", 5), ("Applebee's", 4), ("Chili's", 3), ("TGI Friday's", 2), ("McDonald's", 1)]
events = [("Amusement Park", 5), ("Zoo", 4), ("Museum", 3), ("Beach", 2), ("Park", 1)]

# The best vacation has one hotel, one restaurant and one event
MAX_SCORE = sum(max(score for _, score in options) for options in (hotels, restaurants, events))


def all_vacations():
    """Every (hotel, restaurant, event, score) combination, in random order."""
    vacations = [
        (hotel, restaurant, event, hotel_score + restaurant_score + event_score)
        for (hotel, hotel_score), (restaurant, restaurant_score), (event, event_score)
        in itertools.product(hotels, restaurants, events)
    ]
    random.shuffle(vacations)
    return vacations


def main():
    remaining = all_vacations()
    total = len(remaining)
    rejections = 0

    while True:
        hotel, restaurant, event, score = remaining.pop()
        print(f"Your vacation includes a stay at the {hotel}, a meal at {restaurant}, "
              f"and a visit to the {event} for a total score of {score}.")
        if not remaining:
            print("There are no other vacations left, so this is the one.")
            break

        answer = ""
        while answer not in ("keep", "try again"):
            answer = input("Would you like to keep this vacation or try again? (keep/try again) ").strip().lower()
        if answer == "keep":
            break
        rejections += 1

    print(f"Great, have a fantastic vacation! The maximum possible score was {MAX_SCORE}, "
          f"and your actual score was {score}.")
    print(f"You rejected {rejections} vacations out of {total} possible combinations.")


if __name__ == "__main__":
    main()
