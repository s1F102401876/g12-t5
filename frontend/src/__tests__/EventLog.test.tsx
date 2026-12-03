import { render, screen } from "@testing-library/react";
import { EventLog } from "@/components/Dashboard/EventLog";

describe("EventLog", () => {
  const mockLogs = [
    {
      timestamp: "2024-01-15 10:30:00",
      roomId: "101",
      event: "FALL",
    },
    {
      timestamp: "2024-01-15 10:31:00",
      roomId: "102",
      event: "SITTING",
    },
  ];

  it("renders empty state correctly", () => {
    render(<EventLog logs={[]} />);

    expect(screen.getByText("イベントなし")).toBeInTheDocument();
  });

  it("renders logs correctly", () => {
    render(<EventLog logs={mockLogs} />);

    expect(screen.getByText("101号室")).toBeInTheDocument();
    expect(screen.getByText("102号室")).toBeInTheDocument();
    expect(screen.getByText("転倒")).toBeInTheDocument();
    expect(screen.getByText("SITTING")).toBeInTheDocument();
  });

  it("renders timestamps correctly", () => {
    render(<EventLog logs={mockLogs} />);

    expect(screen.getByText("2024-01-15 10:30:00")).toBeInTheDocument();
    expect(screen.getByText("2024-01-15 10:31:00")).toBeInTheDocument();
  });

  it("renders multiple logs", () => {
    const manyLogs = Array.from({ length: 10 }, (_, i) => ({
      timestamp: `2024-01-15 10:${30 + i}:00`,
      roomId: `${101 + i}`,
      event: "FALL",
    }));

    render(<EventLog logs={manyLogs} />);

    expect(screen.getByText("101号室")).toBeInTheDocument();
    expect(screen.getByText("110号室")).toBeInTheDocument();
  });
});
