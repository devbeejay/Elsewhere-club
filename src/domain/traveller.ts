import { needsRoommate, type Draft } from "./booking.ts";

export type Gender = "woman" | "man" | "nonbinary" | "unsaid";
export type ShareWith = "women" | "men" | "nonbinary";

export interface Contact {
  name: string;
  nickname: string;
  email: string;
  phone: string;
  guestName: string;
  guestEmail: string;
}

/** Sensitive, so it's kept in memory only and never written to storage. */
export interface PrivateAnswers {
  gender: Gender | null;
  shareWith: ShareWith[];
  needs: string;
}

export const emptyContact: Contact = {
  name: "",
  nickname: "",
  email: "",
  phone: "",
  guestName: "",
  guestEmail: "",
};

export const noPrivateAnswers: PrivateAnswers = { gender: null, shareWith: [], needs: "" };

export const genderOptions: { id: Gender; label: string }[] = [
  { id: "woman", label: "Woman" },
  { id: "man", label: "Man" },
  { id: "nonbinary", label: "Non-binary" },
  { id: "unsaid", label: "Prefer not to say" },
];

export const shareWithOptions: { id: ShareWith; label: string }[] = [
  { id: "women", label: "Women" },
  { id: "men", label: "Men" },
  { id: "nonbinary", label: "Non-binary people" },
];

export const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());
export const isInternationalPhone = (value: string) => /^\+[\d\s().-]{7,}$/.test(value.trim());

export const EMAIL_ERROR = "Enter a full email, such as name@example.com";
export const PHONE_ERROR = "Start the number with + and the country code";

export type DetailsErrors = Partial<Record<keyof Contact | "gender" | "shareWith", string>>;

export function validateContact(contact: Contact): DetailsErrors {
  const errors: DetailsErrors = {};
  if (!contact.name.trim()) errors.name = "Enter your full name";
  if (!contact.email.trim()) errors.email = "Enter your email";
  else if (!isEmail(contact.email)) errors.email = EMAIL_ERROR;
  if (!contact.phone.trim()) errors.phone = "Enter your mobile number";
  else if (!isInternationalPhone(contact.phone)) errors.phone = PHONE_ERROR;
  return errors;
}

export function validateDetails(
  draft: Draft,
  contact: Contact,
  answers: PrivateAnswers,
): DetailsErrors {
  const errors = validateContact(contact);
  if (draft.party === "two") {
    if (!contact.guestName.trim()) errors.guestName = "Enter the other traveller’s full name";
    if (!contact.guestEmail.trim()) errors.guestEmail = "Enter the other traveller’s email";
    else if (!isEmail(contact.guestEmail)) errors.guestEmail = EMAIL_ERROR;
  }
  if (needsRoommate(draft)) {
    if (!answers.gender) errors.gender = "Choose how you describe yourself";
    if (!answers.shareWith.length) errors.shareWith = "Choose who you’re comfortable sharing with";
  }
  return errors;
}

export const hasErrors = (errors: object) => Object.keys(errors).length > 0;

/** Names aren't split, because first and last names don't work the same way everywhere. */
export const callName = (contact: Contact) => contact.nickname.trim() || contact.name.trim();
