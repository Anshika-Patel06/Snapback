import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import { MemoryProvider } from "../contexts/MemoryContext";
import { Categories, Reminders } from "../pages/Workspace";
import { Plans, Stories } from "../pages/Archaeology";
import Library from "../pages/Library";
import Dashboard from "../pages/Dashboard";
import { MemoryCard } from "../components/MemoryCard";
import { makeDemoData } from "./demo";

const actions = { onUpload: () => {}, onOpen: () => {}, onRemind: () => {} };
function markup<Props extends object>(
  component: ComponentType<Props>,
  props: Props,
  path = "/"
) {
  return renderToStaticMarkup(
    createElement(Router, {
      ssrPath: path,
      children: createElement(MemoryProvider, {
        children: createElement(component, props),
      }),
    })
  );
}
describe("real component rendering without browser automation", () => {
  it("renders the exact positioning and prominent search/recovery/story controls", () => {
    const html = markup(Dashboard, actions);
    expect(html).toContain(
      "Recover the memory. Understand the intention. Complete the action."
    );
    expect(html).toContain("dashboard-memory-search");
    expect(html).toContain("Connected stories");
    expect(html).toContain("Your Memories, Recovered");
  });
  it("renders the requested queries and local saved-date filters", () => {
    const html = markup(
      Library,
      { ...actions, mode: "search", onDelete: () => {} },
      "/search"
    );
    expect(html).toContain("Find the internship I saved last month");
    expect(html).toContain("Find the scholarship deadline");
    expect(html).toContain("laptop I wanted to buy");
    expect(html).toContain('type="date"');
    expect(html).toContain("Best text matches");
  });
  it("renders four-step story evidence and editable relationship controls", () => {
    const html = markup(Stories, actions, "/stories");
    expect(html).toContain("4 linked screenshots");
    expect(html).toContain("Fictional demo story");
    expect(html).toContain("Who can apply?");
    expect(html).toContain("How to apply");
    expect(html).toContain("A sample application update");
    expect(html).toContain("Why these connect");
    expect(html).toContain("Remove from story");
  });
  it("renders active demo plans rather than an empty default review screen", () => {
    const html = markup(Plans, actions, "/plans");
    expect(html).toContain("Forgotten Plans");
    expect(html).toContain("Not started");
    expect(html).toContain("Demo screenshot");
    expect(html).toContain("Mark as applied");
    expect(html).toContain("Dismissed");
  });
  it("renders all eleven categories without missing icon crashes", () => {
    const html = markup(Categories, {}, "/categories");
    for (const category of [
      "Internships",
      "Education",
      "Travel",
      "Shopping",
      "Events",
      "Documents",
      "Ideas",
      "Other",
      "Career",
      "Personal",
      "Finance",
    ])
      expect(html).toContain(category);
  });
  it("renders linked reminders and all status views, with no background promise", () => {
    const html = markup(
      Reminders,
      { onCreate: () => {}, onEdit: () => {}, onOpen: () => {} },
      "/reminders"
    );
    for (const text of [
      "Upcoming",
      "Overdue",
      "Dismissed",
      "Completed",
      "Open original screenshot",
      "nothing is delivered while the browser is closed",
    ])
      expect(html).toContain(text);
  });
  it("labels sample cards and shows their current chosen status", () => {
    const memory = makeDemoData().memories[0];
    const html = renderToStaticMarkup(
      createElement(MemoryCard, {
        memory,
        onOpen: () => {},
        onRemind: () => {},
      })
    );
    expect(html).toContain("Demo sample");
    expect(html).toContain("Not started");
  });
});
