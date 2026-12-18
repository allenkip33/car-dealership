/** Stands in while the 3D view starts, and stays if the device can't show 3D. */
export function CarLoader({ failed }: { failed?: boolean }) {
  return (
    <div className="grid size-full place-items-center bg-night p-6 text-center text-pale/80">
      <p role="status">{failed ? "This device can't show the 3D view. The photos show the car instead." : "Opening the 3D view"}</p>
    </div>
  );
}
