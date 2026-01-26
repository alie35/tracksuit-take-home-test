import { type FormEvent, useState } from "react";
import { BRANDS } from "../../lib/consts.ts";
import { Button } from "../button/button.tsx";
import { Modal, type ModalProps } from "../modal/modal.tsx";
import styles from "./add-insight.module.css";
import { Insight } from "../../schemas/insight.ts";

type AddInsightProps = ModalProps & {
  onInsightAdded?: () => void;
};

type FormState = {
  brand: string;
  text: string;
  zodErrors: {
    brand?: string;
    text?: string;
  };
  isSubmitting: boolean;
  isValid: boolean;
  touched: boolean;
};

export const AddInsight = (props: AddInsightProps) => {
  const [formState, setFormState] = useState<FormState>({
    brand: "",
    text: "",
    zodErrors: {},
    isSubmitting: false,
    isValid: false,
    touched: false,
  });

  // Validate form fields using Zod
  const validateForm = (): boolean => {
    const brandNum = formState.brand
      ? parseInt(formState.brand, 10)
      : undefined;
    const trimmedText = formState.text.trim();

    const result = Insight.omit({ id: true, createdAt: true }).safeParse({
      brand: brandNum,
      text: trimmedText,
    });

    if (result.success) {
      setFormState((prev) => ({
        ...prev,
        zodErrors: {},
        isValid: true,
      }));
      return true;
    } else {
      // Extract field-specific errors from Zod validation
      const fieldErrors = result.error?.flatten().fieldErrors;
      const zodErrors = {
        brand: fieldErrors?.brand?.[0],
        text: fieldErrors?.text?.[0],
      };

      setFormState((prev) => ({
        ...prev,
        zodErrors,
        isValid: false,
      }));
      return false;
    }
  };

  // Handle form submission and creates an insight
  const addInsight = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const trimmedText = formState.text.trim();
    const brandNum = parseInt(formState.brand, 10);

    setFormState((prev) => ({ ...prev, isSubmitting: true, zodErrors: {} }));

    try {
      const response = await fetch("/api/insights", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          brand: brandNum,
          text: trimmedText,
        }),
      });

      if (response.ok) {
        props.onClose();
        props.onInsightAdded?.();

        // Reset form state
        setFormState({
          brand: "",
          text: "",
          zodErrors: {},
          isSubmitting: false,
          isValid: false,
          touched: false,
        });
      } else {
        const errorData = await response.json();
        alert(
          `Insight could not be created: ${
            errorData.message || "Unknown error"
          }`,
        );

        setFormState((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
      }
    } catch (_error) {
      alert("Insight could not be created. Please try again.");
      setFormState((prev) => ({
        ...prev,
        isSubmitting: false,
      }));
    }
  };

  // Updates form state on input change
  const handleInputChange = (field: "brand" | "text", value: string) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
      zodErrors: { ...prev.zodErrors, [field]: undefined },
      touched: true,
    }));
  };

  return (
    <Modal {...props}>
      <h1 className={styles.heading}>Add a new insight</h1>
      <form className={styles.form} onSubmit={addInsight}>
        <label className={styles.field}>
          Brand
          <select
            name="brand"
            className={`${styles["field-input"]} ${
              formState.zodErrors.brand ? styles.error : ""
            }`}
            value={formState.brand}
            onChange={(e) => handleInputChange("brand", e.target.value)}
          >
            <option value="">Select a brand</option>
            {BRANDS.map(({ id, name }) => (
              <option value={id} key={id}>{name}</option>
            ))}
          </select>
          {formState.zodErrors.brand && (
            <span className={styles.errorText}>
              {formState.zodErrors.brand}
            </span>
          )}
        </label>
        <label className={styles.field}>
          Insight
          <textarea
            name="text"
            className={`${styles["field-input"]} ${
              formState.zodErrors.text ? styles.error : ""
            }`}
            rows={5}
            placeholder="Something insightful..."
            value={formState.text}
            onChange={(e) => handleInputChange("text", e.target.value)}
          />
          <div className={styles.characterCount}>
            {formState.text.length}/1000 characters
          </div>
          {formState.zodErrors.text && (
            <span className={styles.errorText}>{formState.zodErrors.text}</span>
          )}
        </label>
        <Button
          className={styles.submit}
          type="submit"
          label={formState.isSubmitting ? "Adding..." : "Add insight"}
          disabled={formState.isSubmitting || !formState.touched}
        />
      </form>
    </Modal>
  );
};
