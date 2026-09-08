import { ArrowUpRight, Copy, FileEdit, Trash2 } from "@operonstudio/icons";
import { Box, Button, Card, toast } from "@operonstudio/ui";
import { Link, useNavigate } from "@tanstack/react-router";
import * as classes from "./style";

/** How the list draws itself. `row` is one project per line; `grid` is a tile. */
export type ProjectLayout = "row" | "grid";

export interface ProjectCardProps {
  id: string;
  title: string;
  description: string;
  layout?: ProjectLayout;
  onEdit: (id: string, title: string, description: string) => void;
  onDelete: (id: string, title: string) => void;
}

export const ProjectCard = ({
  id,
  title,
  description,
  layout = "row",
  onEdit,
  onDelete,
}: ProjectCardProps) => {
  const navigate = useNavigate();

  /**
   * The id is on the card in both layouts because it is what an API call, a
   * webhook and a support thread all need, and the console showed it nowhere.
   * It sits outside the link: a button inside an anchor is not valid markup,
   * and browsers disagree about which of the two a click belongs to.
   */
  const identifier = (
    <Box {...classes.idRowStyle}>
      <Box {...classes.idStyle} title={id}>
        {id}
      </Box>
      <Button
        variant="ghost"
        size="sm"
        iconOnly
        title="Copy project id"
        aria-label={`Copy the id of ${title}`}
        onClick={() => {
          void navigator.clipboard?.writeText(id);
          toast.success("Project id copied");
        }}
      >
        <Copy size={13} />
      </Button>
    </Box>
  );

  const edit = (
    <Button
      variant="ghost"
      size="sm"
      title="Edit"
      aria-label={`Edit ${title}`}
      startIcon={<FileEdit size={14} />}
      onClick={() => onEdit(id, title, description)}
    >
      Edit
    </Button>
  );

  const remove = (
    <Button
      variant="ghost"
      size="sm"
      title="Delete"
      aria-label={`Delete ${title}`}
      startIcon={<Trash2 size={14} />}
      onClick={() => onDelete(id, title)}
    >
      Delete
    </Button>
  );

  if (layout === "grid") {
    return (
      <Card padding="md" shadow="none" interactive>
        <Box {...classes.cardTileStyle}>
          <Link
            to="/projects/$projectId"
            params={{ projectId: id }}
            data-operon-id="project-card-open"
            {...classes.tileLinkStyle}
          >
            <h2 {...classes.titleStyle}>{title}</h2>
            {description ? (
              <p {...classes.tileDescriptionStyle}>{description}</p>
            ) : (
              <p {...classes.tileNoDescriptionStyle}>No description yet.</p>
            )}
          </Link>

          {identifier}

          <Box {...classes.tileActionsStyle}>
            <Button
              variant="ghost"
              size="sm"
              endIcon={<ArrowUpRight size={14} />}
              onClick={() =>
                navigate({
                  to: "/projects/$projectId",
                  params: { projectId: id },
                })
              }
            >
              Open
            </Button>
            <Box {...classes.actionsStyle}>
              {edit}
              {remove}
            </Box>
          </Box>
        </Box>
      </Card>
    );
  }

  return (
    <Card padding="md" shadow="none" interactive>
      <Box {...classes.cardRowStyle}>
        <Link
          to="/projects/$projectId"
          params={{ projectId: id }}
          data-operon-id="project-card-open"
          {...classes.linkStyle}
        >
          <Box {...classes.textGroupStyle}>
            <h2 {...classes.titleStyle}>{title}</h2>
            {description && <p {...classes.descriptionStyle}>{description}</p>}
          </Box>
        </Link>

        {identifier}

        <Box {...classes.actionsStyle}>
          {edit}
          {remove}
        </Box>
      </Box>
    </Card>
  );
};
