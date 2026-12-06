"""Ordinary World controls shared by the browser regression drivers."""
from playwright.sync_api import expect

CONTACT = "Speak with Duty Harbormaster"
WORK = "A Clear Quay"
OFFER = "Soundings of Ashen Reef"
REPORT = "Report Soundings findings"
ACCEPT = "Accept quest"
SURVEY = "Advance Ashen Reef survey shift"
SUBMIT = "Submit Soundings — 5 gold"
WORK_ACTIONS = ("Accept assignment", "Withdraw before work", "Complete assigned work and report")


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def show_topics(page):
    office = page.get_by_role("article", name="Harbormaster's Office")
    if button(office, CONTACT).count():
        button(office, CONTACT).click()
    elif not office.get_by_role("heading", name="Harbor matters").count():
        office.get_by_role("button", name="Back to topics" if button(office, "Back to topics").count() else "Decline",
                           exact=True).click()
    expect(office.get_by_role("heading", name="Harbor matters")).to_be_visible()
    return office


def open_topic(page, topic):
    button(page, "Home").click()
    detail = page.get_by_role("region", name="Harbor work" if topic == WORK else "Soundings details")
    heading = detail.get_by_role("heading", name=topic, exact=True)
    if not heading.count():
        office = show_topics(page)
        button(office, topic).click()
    expect(heading).to_be_visible()
    return detail


def prepare_action(page, tab, action):
    topic = {ACCEPT: OFFER, SUBMIT: REPORT}.get(action)
    if action in WORK_ACTIONS:
        topic = WORK
    if topic:
        assert tab == "Home"
        open_topic(page, topic)
    else:
        button(page, tab).click()


def assert_work_unavailable(page, *, report_available):
    button(page, "Home").click()
    office = page.get_by_role("article", name="Harbormaster's Office")
    if report_available:
        topics = show_topics(page)
        expect(button(topics, REPORT)).to_be_visible()
        expect(button(topics, WORK)).to_have_count(0)
    else:
        expect(office).to_have_count(0)
    for action in (*WORK_ACTIONS, ACCEPT):
        expect(button(page, action)).to_have_count(0)
