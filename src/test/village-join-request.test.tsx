import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  apiFetch: vi.fn(),
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
  emptyVillageCatalog: false,
}));

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return { ...actual, apiFetch: mocks.apiFetch };
});

vi.mock("sonner", () => ({
  toast: { error: mocks.toastError, success: mocks.toastSuccess },
}));

import { VillageJoinRequestPage } from "@/components/public/VillageJoinRequestPage";

describe("village join request", () => {
  beforeEach(() => {
    mocks.apiFetch.mockReset().mockImplementation((path: string) => {
      if (path === "/provinces") {
        return Promise.resolve({ success: true, data: [{ id: 1, name: "Jawa Tengah" }] });
      }
      if (path.startsWith("/regencies")) {
        return Promise.resolve({ success: true, data: [{ id: 2, name: "Kabupaten Uji" }] });
      }
      if (path.startsWith("/districts")) {
        return Promise.resolve({ success: true, data: [{ id: 3, name: "Kecamatan Uji" }] });
      }
      if (path.startsWith("/village-catalog")) {
        return Promise.resolve({
          success: true,
          data: mocks.emptyVillageCatalog ? [] : [{ id: 11, code: "3303000001", name: "Desa Uji" }],
        });
      }
      if (path === "/village-registration-requests/new") {
        return Promise.resolve({
          success: true,
          message: "Pengajuan desa baru dikirim ke Super Admin.",
        });
      }
      if (path === "/village-registration-requests") {
        return Promise.resolve({
          success: true,
          message: "Pengajuan berhasil dikirim ke Super Admin.",
          data: { id: 42, village_name: "Desa Uji" },
        });
      }
      return Promise.resolve({ success: true, data: [] });
    });
    mocks.emptyVillageCatalog = false;
    mocks.toastError.mockReset();
    mocks.toastSuccess.mockReset();
  });

  it("keeps the submit button clickable before a village is selected", () => {
    render(<VillageJoinRequestPage />);

    expect(screen.getByRole("button", { name: /Kirim pengajuan/ })).toBeEnabled();
  });

  it("posts the completed application and confirms it was queued for Super Admin", async () => {
    render(<VillageJoinRequestPage />);

    await screen.findByRole("option", { name: "Kabupaten Uji" });
    fireEvent.change(screen.getByLabelText(/Kabupaten\/Kota/), { target: { value: "2" } });
    await screen.findByRole("option", { name: "Kecamatan Uji" });
    fireEvent.change(screen.getByLabelText(/Kecamatan/), { target: { value: "3" } });
    await screen.findByRole("option", { name: "Desa Uji · 3303000001" });
    fireEvent.change(screen.getByLabelText(/^Desa/), { target: { value: "11" } });

    fireEvent.change(screen.getByLabelText(/Nama perwakilan desa/), {
      target: { value: "Perwakilan Uji" },
    });
    fireEvent.change(screen.getByLabelText(/Jabatan/), { target: { value: "Kepala Desa" } });
    fireEvent.change(screen.getByLabelText(/Email untuk akun admin desa/), {
      target: { value: "perwakilan@example.test" },
    });
    fireEvent.change(screen.getByLabelText(/Alamat kantor desa/), {
      target: { value: "Kantor Desa Uji" },
    });
    fireEvent.change(screen.getByLabelText(/Tautan lokasi Google Maps/), {
      target: {
        value: "https://www.google.com/maps/search/?api=1&query=-7.2%2C110.4",
      },
    });
    fireEvent.change(screen.getByLabelText(/Latitude/), { target: { value: "-7.2" } });
    fireEvent.change(screen.getByLabelText(/Longitude/), { target: { value: "110.4" } });
    fireEvent.click(screen.getByRole("button", { name: /Kirim pengajuan/ }));

    await waitFor(() => {
      expect(mocks.apiFetch).toHaveBeenCalledWith(
        "/village-registration-requests",
        expect.objectContaining({ method: "POST" }),
      );
    });
    expect(screen.getByRole("status")).toHaveTextContent("sudah masuk ke antrean Super Admin");
  });

  it("replaces an empty village picker with the new-village request form", async () => {
    mocks.emptyVillageCatalog = true;
    render(<VillageJoinRequestPage />);

    await screen.findByRole("option", { name: "Kabupaten Uji" });
    fireEvent.change(screen.getByLabelText(/Kabupaten\/Kota/), { target: { value: "2" } });
    await screen.findByRole("option", { name: "Kecamatan Uji" });
    fireEvent.change(screen.getByLabelText(/Kecamatan/), { target: { value: "3" } });

    fireEvent.click(await screen.findByRole("button", { name: "Desa Baru" }));
    expect(screen.getByLabelText(/Nama desa\/kelurahan/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Desa$/)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Nama desa\/kelurahan/), {
      target: { value: "Desa Baru Uji" },
    });
    fireEvent.change(screen.getByLabelText(/Kode wilayah resmi/), {
      target: { value: "3303000002" },
    });
    fireEvent.change(screen.getByLabelText(/Nama perwakilan desa/), {
      target: { value: "Perwakilan Uji" },
    });
    fireEvent.change(screen.getByLabelText(/Jabatan perwakilan/), {
      target: { value: "Kepala Desa" },
    });
    fireEvent.change(screen.getByLabelText(/Email untuk akun admin desa/), {
      target: { value: "perwakilan-baru@example.test" },
    });
    fireEvent.change(screen.getByLabelText(/Alamat kantor desa/), {
      target: { value: "Kantor Desa Baru Uji" },
    });
    fireEvent.change(screen.getByLabelText(/Tautan lokasi Google Maps/), {
      target: {
        value: "https://www.google.com/maps/search/?api=1&query=-7.2%2C110.4",
      },
    });
    fireEvent.change(screen.getByLabelText(/Latitude/), { target: { value: "-7.2" } });
    fireEvent.change(screen.getByLabelText(/Longitude/), { target: { value: "110.4" } });
    fireEvent.click(screen.getByRole("button", { name: /Kirim pengajuan desa baru/ }));

    await waitFor(() => {
      expect(mocks.apiFetch).toHaveBeenCalledWith(
        "/village-registration-requests/new",
        expect.objectContaining({
          method: "POST",
          body: expect.stringContaining('"village_name":"Desa Baru Uji"'),
        }),
      );
    });
    expect(
      JSON.parse(
        String(
          mocks.apiFetch.mock.calls.find(
            ([path]) => path === "/village-registration-requests/new",
          )?.[1]?.body,
        ),
      ),
    ).toMatchObject({
      requester_name: "Perwakilan Uji",
      requester_email: "perwakilan-baru@example.test",
      maps_url: "https://www.google.com/maps/search/?api=1&query=-7.2%2C110.4",
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Super Admin akan memeriksa pengajuan",
    );
  });
});
