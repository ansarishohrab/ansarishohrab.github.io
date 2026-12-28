/* eslint-disable testing-library/no-unnecessary-act, testing-library/no-container, import/first */
// Jest in react-scripts 5 cannot resolve react-router-dom v7 package exports,
// so provide a tiny in-memory router with the same API surface App uses.
jest.mock(
  "react-router-dom",
  () => {
  const React = require("react");
  const Ctx = React.createContext("/");
  return {
    MemoryRouter: ({ initialEntries, children }) =>
      React.createElement(Ctx.Provider, { value: initialEntries[0] }, children),
    Routes: ({ children }) => {
      const path = React.useContext(Ctx);
      const kids = React.Children.toArray(children);
      const match =
        kids.find((k) => k.props.path === path) ||
        kids.find((k) => k.props.path === "*");
      return match ? match.props.element : null;
    },
    Route: () => null,
    Navigate: ({ to }) => React.createElement("div", null, `redirect:${to}`),
    Link: ({ to, children, className }) =>
      React.createElement("a", { href: to, className }, children),
    NavLink: ({ to, children, className }) =>
      React.createElement(
        "a",
        { href: to, className: typeof className === "function" ? className({ isActive: false }) : className },
        children
      ),
  };
  },
  { virtual: true }
);

import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

async function renderAt(path) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    );
  });
  // Let DataContextProvider's effect populate the profile.
  await act(async () => {});
  return {
    container,
    cleanup: async () => {
      await act(async () => root.unmount());
      container.remove();
    },
  };
}

test("about page renders name and new projects data loads", async () => {
  const { container, cleanup } = await renderAt("/about");
  expect(container.textContent).toContain("Sohrab Alam Ansari");
  expect(container.textContent).toContain("About Me");
  const labels = [...container.querySelectorAll("a[aria-label]")].map((a) =>
    a.getAttribute("aria-label")
  );
  expect(labels).toEqual(expect.arrayContaining(["Instagram", "GitHub", "LinkedIn"]));
  await cleanup();
});

test("resume route renders with download button", async () => {
  const { container, cleanup } = await renderAt("/resume");
  expect(container.textContent).toContain("Download Resume");
  expect(container.textContent).toContain("Experience");
  await cleanup();
});

test("portfolio route lists Roomchart and Expense Tracker first", async () => {
  const { container, cleanup } = await renderAt("/portfolio");
  const titles = [...container.querySelectorAll(".project-title")].map(
    (el) => el.textContent
  );
  expect(titles[0]).toMatch(/Roomchart/);
  expect(titles[1]).toMatch(/Expense Tracker/);
  await cleanup();
});

test("unknown route shows not found with link home", async () => {
  const { container, cleanup } = await renderAt("/no-such-page");
  expect(container.textContent).toContain("Page Not Found");
  expect(container.querySelector('a[href="/about"]')).not.toBeNull();
  await cleanup();
});
