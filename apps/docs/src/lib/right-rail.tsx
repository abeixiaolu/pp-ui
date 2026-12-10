import { createContext, useContext, useState, type ReactNode } from "react";

interface RightRailValue {
  node: HTMLElement | null;
  setNode: (node: HTMLElement | null) => void;
}

const RightRailContext = createContext<RightRailValue>({
  node: null,
  setNode: () => {},
});

export function RightRailProvider({ children }: { children: ReactNode }) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  return (
    <RightRailContext.Provider value={{ node, setNode }}>{children}</RightRailContext.Provider>
  );
}

export function RightRailTarget() {
  const { setNode } = useContext(RightRailContext);
  return <div ref={setNode} className="contents" />;
}

export function useRightRailNode() {
  return useContext(RightRailContext).node;
}
