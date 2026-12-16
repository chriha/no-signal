declare module "*.md" {
  const record: import("../tools/records").RecordModule;
  export default record;
}
