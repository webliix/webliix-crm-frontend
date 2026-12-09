import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import MenuItem from "@mui/material/MenuItem";
import AddIcon from "@mui/icons-material/Add";
import { AppDrawer } from "@/shared/components/ui/dialog";
import { AppButton } from "@/shared/components/ui/button";
import { AppTextField } from "@/shared/components/ui/form";
import { CURRENCY_OPTIONS, TIMEZONE_OPTIONS, suggestLocalizationFromCountry } from "@/shared/constants/localization";
import { useCreateCustomer } from "../hooks/useCustomerMutations";
import { tokens } from "@/theme/tokens";
import type { CreateCustomerRequest } from "../types/customer.types";

interface CustomerCreateDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CustomerCreateDrawer({ open, onClose }: CustomerCreateDrawerProps) {
  const createMutation = useCreateCustomer();
  const [manualLocalizationOverride, setManualLocalizationOverride] = useState(false);
  const { register, handleSubmit, reset, control, watch, setValue } = useForm<CreateCustomerRequest>({
    defaultValues: {
      active: true,
      country: "India",
      preferredCurrency: "INR",
      timezone: "Asia/Kolkata",
    },
  });

  const watchedCountry = watch("country");

  useEffect(() => {
    if (!manualLocalizationOverride && watchedCountry !== undefined) {
      const suggested = suggestLocalizationFromCountry(watchedCountry);
      setValue("preferredCurrency", suggested.currency);
      setValue("timezone", suggested.timezone);
    }
  }, [watchedCountry, manualLocalizationOverride, setValue]);

  const onSubmit = (data: CreateCustomerRequest) => {
    createMutation.mutate(
      {
        ...data,
        lifetimeValue: data.lifetimeValue ? Number(data.lifetimeValue) : 0,
      },
      {
        onSuccess: () => {
          setManualLocalizationOverride(false);
          reset();
          onClose();
        },
      }
    );
  };

  return (
    <AppDrawer
      open={open}
      onClose={onClose}
      title="Onboard New Client Account"
      subtitle="Register customer details and automatically dispatch account credentials"
      width="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Box sx={{ display: "grid", gap: 2.5 }}>
          <Box>
            <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
              Company / Client Name *
            </Typography>
            <AppTextField
              placeholder="e.g., Acme Technologies Pvt Ltd"
              {...register("companyName", { required: true })}
            />
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" }, gap: 2 }}>
            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                Primary Contact Person
              </Typography>
              <AppTextField placeholder="e.g., Sarah Connor" {...register("contactPerson")} />
            </Box>

            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                Email Address (For Invoices & Notices) *
              </Typography>
              <AppTextField
                type="email"
                placeholder="billing@acme.com"
                {...register("email", { required: true })}
              />
            </Box>

            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                Phone Number (WhatsApp)
              </Typography>
              <AppTextField placeholder="+91 98765 43210" {...register("phone")} />
            </Box>

            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                GST / Tax ID
              </Typography>
              <AppTextField placeholder="29AAAAA0000A1Z5" {...register("gstNumber")} />
            </Box>

            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                Website
              </Typography>
              <AppTextField placeholder="https://acme.com" {...register("website")} />
            </Box>

            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                Initial Lifetime Value
              </Typography>
              <AppTextField type="number" placeholder="0" {...register("lifetimeValue")} />
            </Box>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" }, gap: 2 }}>
            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                Billing Address
              </Typography>
              <AppTextField placeholder="Street address, Suite / Floor" {...register("address")} />
            </Box>
            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                Client Portal Password (Optional)
              </Typography>
              <AppTextField
                type="text"
                placeholder="Leave blank to auto-generate password"
                helperText="Custom password for client login; auto-generated if left empty."
                {...register("password")}
              />
            </Box>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1.5 }}>
            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                City
              </Typography>
              <AppTextField placeholder="e.g., Bengaluru" {...register("city")} />
            </Box>
            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                State
              </Typography>
              <AppTextField placeholder="e.g., Karnataka" {...register("state")} />
            </Box>
            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                Country
              </Typography>
              <AppTextField placeholder="India" {...register("country")} />
            </Box>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                Client Portal Currency
              </Typography>
              <Controller
                name="preferredCurrency"
                control={control}
                render={({ field }) => (
                  <AppTextField
                    select
                    fullWidth
                    value={field.value || "INR"}
                    onChange={(e) => {
                      setManualLocalizationOverride(true);
                      field.onChange(e.target.value);
                    }}
                    helperText="Displayed across client's billing & invoices"
                  >
                    {CURRENCY_OPTIONS.map((opt) => (
                      <MenuItem key={opt.code} value={opt.code}>
                        {opt.label}
                      </MenuItem>
                    ))}
                  </AppTextField>
                )}
              />
            </Box>

            <Box>
              <Typography variant="caption" fontWeight={600} color={tokens.colors.secondary[700]} sx={{ mb: 0.5, display: "block" }}>
                Client Portal Timezone
              </Typography>
              <Controller
                name="timezone"
                control={control}
                render={({ field }) => (
                  <AppTextField
                    select
                    fullWidth
                    value={field.value || "Asia/Kolkata"}
                    onChange={(e) => {
                      setManualLocalizationOverride(true);
                      field.onChange(e.target.value);
                    }}
                    helperText="Used for client dates & portal timestamps"
                  >
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <MenuItem key={tz.value} value={tz.value}>
                        {tz.label}
                      </MenuItem>
                    ))}
                  </AppTextField>
                )}
              />
            </Box>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 2 }}>
            <AppButton appVariant="ghost" onClick={onClose} disabled={createMutation.isPending}>
              Cancel
            </AppButton>
            <AppButton
              type="submit"
              appVariant="primary"
              startIcon={<AddIcon sx={{ fontSize: 18 }} />}
              loading={createMutation.isPending}
              loadingText="Creating & Emailing..."
            >
              Onboard Client
            </AppButton>
          </Box>
        </Box>
      </form>
    </AppDrawer>
  );
}
