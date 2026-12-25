import { fieldLabel, fieldName, listFields } from "./fields";
import * as classes from "./style";

interface ContentFieldsProps {
  data: Record<string, unknown>;
  /** Shows this many, then says how many are left. */
  limit?: number;
}

/** A payload as a person reads it: each field's name, and what is in it. */
export const ContentFields = ({
  data,
  limit = Number.POSITIVE_INFINITY,
}: ContentFieldsProps) => {
  const fields = listFields(data).filter(
    ({ value }) => value !== "" && value !== null,
  );
  if (fields.length === 0) {
    return <p {...classes.quietStyle}>No field here has anything in it yet.</p>;
  }
  return (
    <dl {...classes.contentFieldsStyle}>
      {fields.slice(0, limit).map(({ path, value }) => (
        <div key={fieldName(path)} {...classes.previewItemStyle}>
          <dt {...classes.quietStyle}>{fieldLabel(path)}</dt>
          <dd {...classes.contentValueStyle}>
            {value === true ? "Yes" : value === false ? "No" : String(value)}
          </dd>
        </div>
      ))}
      {fields.length > limit && (
        <p {...classes.quietStyle}>
          And {fields.length - limit} more{" "}
          {fields.length - limit === 1 ? "field" : "fields"}
        </p>
      )}
    </dl>
  );
};
