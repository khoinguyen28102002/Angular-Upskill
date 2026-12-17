import { inject } from "@angular/core";
import { CanActivateFn, CanDeactivateFn, Router } from "@angular/router";
import { AuthStore } from "../stores/auth.store";

export interface CanLeave {
  hasChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<CanLeave> = (component) => {
  if (!component.hasChanges()) {
    return true;
  } else {
    const confirmLeave = window.confirm(
      "You have unsaved changes. Are you sure you want to leave?"
    );
    return confirmLeave;
  }
};
