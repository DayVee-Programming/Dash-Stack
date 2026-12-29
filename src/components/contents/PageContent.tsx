import type { ReactNode } from "react";
import ContentHeading from "@/components/headings/ContentHeading";
import { useEntrance } from "./useEntrance";

type Props = {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
};

export default function PageContent({ title, actions, children }: Props) {
  const headingRef = useEntrance(".content-heading");

  return (
    <div className="page-content">
      <div ref={headingRef} className="page-top">
        <ContentHeading label={title} />
        {actions}
      </div>
      {children}
    </div>
  );
}
