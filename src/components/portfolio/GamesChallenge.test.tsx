import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import GamesChallenge from "./GamesChallenge";

const bannerAt = (iso: string) => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(iso));
  const { container } = render(
    <MemoryRouter>
      <LanguageProvider>
        <GamesChallenge />
      </LanguageProvider>
    </MemoryRouter>
  );
  return container.querySelector("#videogiochi");
};

afterEach(() => vi.useRealTimers());

describe("GamesChallenge", () => {
  it("stays up through the last minute of 31 December in Rome", () => {
    expect(bannerAt("2026-12-31T22:59:00Z")).not.toBeNull();
  });

  it("disappears at midnight in Rome", () => {
    expect(bannerAt("2026-12-31T23:00:30Z")).toBeNull();
  });
});
