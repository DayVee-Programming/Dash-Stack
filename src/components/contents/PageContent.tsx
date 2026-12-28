import type { ReactNode } from "react";
import ContentHeading from "@/components/headings/ContentHeading";

type Props = {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
};

export default function PageContent({ title, actions, children }: Props) {
  return (
    <div className="page-content">
      <div className="page-top">
        <ContentHeading label={title} />
        {actions}
      </div>
      {children}
    </div>
  );
}
