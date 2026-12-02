/* eslint-disable @typescript-eslint/no-explicit-any */
import { UseFormReturn, useFormContext } from "react-hook-form";
import * as components from "../components/ui";

export const render = (component: any) => {
  if (typeof component == "function") {
    return component;
  }

  if (typeof component == "string") {
    return components[component as keyof typeof components];
  }

  return null;
};

export function getPluginName(plugin: string) {
  return render(plugin)?.pluginName ?? `${plugin}`;
}

export const CUSTOM_COMPONENT_FIELD = "custom-components";

export function registerCustomComponent({
  form,
  component,
  componentName,
}: {
  form: UseFormReturn;
  component: React.ReactNode;
  componentName: string;
}) {
  form.setValue(CUSTOM_COMPONENT_FIELD + "." + componentName, component);
}

export function Render({ component, ...props }: any) {
  const form = useFormContext();

  const Component =
    render(component) ??
    render(form.getValues(CUSTOM_COMPONENT_FIELD + "." + component));

  if (!Component) return null;

  return <Component {...props} />;
}
