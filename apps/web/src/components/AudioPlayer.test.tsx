import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AudioPlayer } from "./AudioPlayer";

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
});

describe("AudioPlayer", () => {
  it("mostra os segundos liberados e o botão de reproduzir", () => {
    render(<AudioPlayer trackId={42} unlockedSeconds={2} attemptsLeft={6} />);

    expect(
      screen.getByRole("button", { name: "Reproduzir trecho" }),
    ).toBeInTheDocument();
    expect(screen.getByText("2s")).toBeInTheDocument();
    expect(screen.getByText(/de 30s liberados/)).toBeInTheDocument();
    expect(screen.getByText(/6 tentativas restantes/)).toBeInTheDocument();
    expect(document.querySelector("audio")).toHaveAttribute(
      "src",
      expect.stringContaining("/api/audio/42"),
    );
  });

  it("pausa e rebobina ao atingir o limite liberado", () => {
    render(<AudioPlayer trackId={1} unlockedSeconds={2} attemptsLeft={5} />);
    const audio = document.querySelector("audio") as HTMLAudioElement;
    audio.currentTime = 3;
    const pause = vi.spyOn(audio, "pause");

    fireEvent.timeUpdate(audio);

    expect(pause).toHaveBeenCalled();
    expect(audio.currentTime).toBe(0);
  });

  it("alterna reprodução com Espaço fora de campos de texto", () => {
    render(<AudioPlayer trackId={1} unlockedSeconds={2} attemptsLeft={6} />);
    const play = vi.spyOn(HTMLMediaElement.prototype, "play");

    fireEvent.keyDown(document.body, { code: "Space" });

    expect(play).toHaveBeenCalled();
  });

  it("reinicia o trecho no replay", () => {
    render(<AudioPlayer trackId={1} unlockedSeconds={2} attemptsLeft={6} />);
    const audio = document.querySelector("audio") as HTMLAudioElement;
    const play = vi.spyOn(audio, "play");
    audio.currentTime = 1.9;

    fireEvent.click(screen.getByRole("button", { name: "Reproduzir trecho" }));

    expect(audio.currentTime).toBe(0);
    expect(play).toHaveBeenCalled();
  });

  it("avisa quando o áudio não está disponível", () => {
    render(<AudioPlayer trackId={1} unlockedSeconds={4} attemptsLeft={4} />);
    const audio = document.querySelector("audio") as HTMLAudioElement;

    fireEvent.error(audio);

    expect(screen.getByRole("status")).toHaveTextContent("Sem áudio hoje");
    expect(screen.getByRole("button", { name: "Reproduzir trecho" })).toBeDisabled();
  });
});
