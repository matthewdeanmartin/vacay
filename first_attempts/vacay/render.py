"""
Class to do jinja stuff
"""
from jinja2 import Environment, PackageLoader, StrictUndefined


class Render:
    def __init__(self):
        # StrictUndefined: a misspelled field is an error, not a silent blank
        self.env = Environment(loader=PackageLoader("vacay", "."), undefined=StrictUndefined)

    def results(self, vacay):
        """Describe a finished vacation. Needs events (description, cost, joy), net and current."""
        return self.env.get_template("results.jinja2").render(vacay=vacay)
