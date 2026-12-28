import {
  AssetCategory,
  CatalogRiskLevel,
  type AdminAssetItem,
  type AdminPriceCompositionSlice,
  type AdminPriceCompositionTone,
} from '@agrochord/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MoreHorizontal, Plus, Trash2, Upload } from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ModalDialog } from '~/components/modal-dialog';
import { ADMIN_QUERY_KEYS, adminApiClient } from '~/services/api-client';
import { useAdminUiStore } from '~/stores/use-admin-ui-store';
import { formatNairaFull } from '~/utils/formatters';

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

const DEFAULT_PRICE_COMPOSITION: AdminPriceCompositionSlice[] = [
  {
    id: 'farm-gate',
    label: 'Partner farm-gate market index',
    percentage: 45,
    tone: 'forest',
  },
  {
    id: 'commodity-desk',
    label: 'Regional wholesale commodity desk',
    percentage: 30,
    tone: 'success',
  },
  {
    id: 'offtake-demand',
    label: 'Verified B2B offtake bids',
    percentage: 15,
    tone: 'accent',
  },
  {
    id: 'handling-buffer',
    label: 'Logistics & quality buffer',
    percentage: 10,
    tone: 'muted',
  },
];

export function AssetsPage() {
  const queryClient = useQueryClient();
  const globalSearch = useAdminUiStore((state) => state.globalSearch);

  const [priceTarget, setPriceTarget] = useState<AdminAssetItem | null>(null);
  const [newPriceNaira, setNewPriceNaira] = useState('');
  const [priceReason, setPriceReason] = useState('');

  const [editTarget, setEditTarget] = useState<AdminAssetItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editSubcategory, setEditSubcategory] = useState('');
  const [editRiskLevel, setEditRiskLevel] = useState<CatalogRiskLevel>(
    CatalogRiskLevel.MEDIUM,
  );
  const [editTagline, setEditTagline] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editCycleValue, setEditCycleValue] = useState('');
  const [editReturnValue, setEditReturnValue] = useState('');
  const [editMaturityDays, setEditMaturityDays] = useState('180');
  const [editInsurancePercent, setEditInsurancePercent] = useState('5');
  const [editRequiredLandUnits, setEditRequiredLandUnits] = useState('0');
  const [editSupportsYield, setEditSupportsYield] = useState(false);
  const [editPriceComposition, setEditPriceComposition] = useState<
    AdminPriceCompositionSlice[]
  >([]);
  const [isUploadingEditPhoto, setIsUploadingEditPhoto] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [symbol, setSymbol] = useState('');
  const [category, setCategory] = useState<AssetCategory>(
    AssetCategory.LIVESTOCK,
  );
  const [unitPriceNaira, setUnitPriceNaira] = useState('50000');
  const [maturityDays, setMaturityDays] = useState('180');
  const [supportsRecurringYield, setSupportsRecurringYield] = useState(false);
  const [createImageUrl, setCreateImageUrl] = useState('');
  const [isUploadingCreatePhoto, setIsUploadingCreatePhoto] = useState(false);

  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [openMenuAssetId, setOpenMenuAssetId] = useState<string | null>(null);

  useEffect(() => {
    if (!openMenuAssetId) {
      return;
    }
    const handleOutsideClick = () => setOpenMenuAssetId(null);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuAssetId(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuAssetId]);

  const assetsQuery = useQuery({
    queryKey: ADMIN_QUERY_KEYS.assets,
    queryFn: () => adminApiClient.listAdminAssets(),
  });

  const openEditModal = (asset: AdminAssetItem) => {
    setEditTarget(asset);
    setEditName(asset.name);
    setEditSubcategory(asset.subcategory);
    setEditRiskLevel(asset.riskLevel);
    setEditTagline(asset.tagline);
    setEditDescription(asset.description);
    setEditImageUrl(asset.imageUrl);
    setEditLocation(asset.locationValue);
    setEditCycleValue(asset.cycleValue);
    setEditReturnValue(asset.returnValue);
    setEditMaturityDays(String(asset.maturityDays));
    setEditInsurancePercent(String(asset.insuranceRateBps / 100));
    setEditRequiredLandUnits(String(asset.requiredLandUnits));
    setEditSupportsYield(asset.supportsRecurringYield);
    setEditPriceComposition(
      asset.priceComposition.length > 0
        ? asset.priceComposition.map((slice) => ({ ...slice }))
        : DEFAULT_PRICE_COMPOSITION.map((slice) => ({ ...slice })),
    );
    setErrorMessage(null);
  };

  const handlePhotoUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    mode: 'edit' | 'create',
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (mode === 'edit') {
      setIsUploadingEditPhoto(true);
    } else {
      setIsUploadingCreatePhoto(true);
    }
    setErrorMessage(null);
    try {
      const mimeType =
        file.type === 'image/png' || file.type === 'image/webp'
          ? file.type
          : 'image/jpeg';
      const dataBase64 = await readFileAsBase64(file);
      const uploaded = await adminApiClient.uploadAdminImage({
        filename: file.name,
        mimeType,
        dataBase64,
      });
      if (mode === 'edit') {
        setEditImageUrl(uploaded.url);
      } else {
        setCreateImageUrl(uploaded.url);
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Photo upload failed.',
      );
    } finally {
      if (mode === 'edit') {
        setIsUploadingEditPhoto(false);
      } else {
        setIsUploadingCreatePhoto(false);
      }
      event.target.value = '';
    }
  };

  const editMutation = useMutation({
    mutationFn: async () => {
      if (!editTarget) {
        return;
      }
      const totalPercent = editPriceComposition.reduce(
        (sum, slice) => sum + Number(slice.percentage || 0),
        0,
      );
      if (editPriceComposition.length > 0 && Math.round(totalPercent) !== 100) {
        throw new Error(
          `Price composition must add up to 100% (currently ${totalPercent}%).`,
        );
      }
      await adminApiClient.updateAdminAsset(editTarget.id, {
        name: editName.trim(),
        subcategory: editSubcategory.trim(),
        riskLevel: editRiskLevel,
        tagline: editTagline.trim(),
        description: editDescription.trim(),
        ...(editImageUrl.trim() ? { imageUrl: editImageUrl.trim() } : {}),
        locationValue: editLocation.trim(),
        cycleValue: editCycleValue.trim(),
        returnValue: editReturnValue.trim(),
        maturityDays: Math.max(1, Number(editMaturityDays)),
        insuranceRateBps: Math.max(
          0,
          Math.round(Number(editInsurancePercent) * 100),
        ),
        requiredLandUnits: Math.max(0, Number(editRequiredLandUnits)),
        supportsRecurringYield: editSupportsYield,
        priceComposition: editPriceComposition.map((slice) => ({
          ...slice,
          label: slice.label.trim(),
          percentage: Number(slice.percentage),
        })),
      });
    },
    onSuccess: async () => {
      setEditTarget(null);
      setFeedbackMessage('Asset details updated.');
      setErrorMessage(null);
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.assets });
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.overview });
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Update failed.');
    },
  });

  const priceMutation = useMutation({
    mutationFn: async () => {
      if (!priceTarget) {
        return;
      }
      const parsedNaira = Number(newPriceNaira);
      if (!Number.isFinite(parsedNaira) || parsedNaira <= 0) {
        throw new Error('Enter a valid positive Naira price.');
      }
      await adminApiClient.updateAssetPrice(priceTarget.slug, {
        unitPriceKobo: Math.round(parsedNaira * 100),
        reason: priceReason.trim() || 'Market price adjustment',
      });
    },
    onSuccess: async () => {
      setPriceTarget(null);
      setNewPriceNaira('');
      setPriceReason('');
      setFeedbackMessage('Asset market price updated.');
      setErrorMessage(null);
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.assets });
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.overview });
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Update failed.');
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      await adminApiClient.createAdminAsset({
        slug: slug.trim().toLowerCase(),
        symbol: symbol.trim().toUpperCase(),
        name: name.trim(),
        category,
        subcategory: category === AssetCategory.CROP ? 'Grains' : 'General',
        riskLevel: CatalogRiskLevel.MEDIUM,
        tagline: `Managed ${name.trim()} investment asset`,
        description: `Invest in professionally managed ${name.trim()} units on Agrochord partner farms.`,
        imageKey:
          category === AssetCategory.LIVESTOCK
            ? 'holding-cattle-herd'
            : category === AssetCategory.CROP
              ? 'asset-maize'
              : 'asset-plantations',
        ...(createImageUrl.trim() ? { imageUrl: createImageUrl.trim() } : {}),
        unitPriceKobo: Math.round(Number(unitPriceNaira) * 100),
        insuranceRateBps: 500,
        requiredLandUnits: category === AssetCategory.CROP ? 1 : 0,
        maturityDays: Math.max(1, Number(maturityDays)),
        cycleValue: `${maturityDays} days`,
        returnValue: '15% - 25%',
        locationValue: 'Ogun & Oyo Farms',
        supportsRecurringYield,
        availableUnits: 500,
        isInfiniteSupply: true,
        priceComposition: DEFAULT_PRICE_COMPOSITION,
      });
    },
    onSuccess: async () => {
      setCreateOpen(false);
      setName('');
      setSlug('');
      setSymbol('');
      setCreateImageUrl('');
      setFeedbackMessage('New market asset created.');
      setErrorMessage(null);
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.assets });
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Create failed.');
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async (asset: AdminAssetItem) =>
      adminApiClient.updateAdminAsset(asset.id, {
        isActive: !asset.isActive,
      }),
    onSuccess: async (updated) => {
      setFeedbackMessage(
        updated.isActive
          ? `${updated.name} resumed on the market.`
          : `${updated.name} paused from the public market.`,
      );
      await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.assets });
    },
  });

  const handleEditSubmit = (event: FormEvent) => {
    event.preventDefault();
    editMutation.mutate();
  };

  const handlePriceSubmit = (event: FormEvent) => {
    event.preventDefault();
    priceMutation.mutate();
  };

  const handleCreateSubmit = (event: FormEvent) => {
    event.preventDefault();
    createMutation.mutate();
  };

  const updateCompositionRow = (
    index: number,
    patch: Partial<AdminPriceCompositionSlice>,
  ) => {
    setEditPriceComposition((prev) =>
      prev.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...patch } : row,
      ),
    );
  };

  const compositionTotal = editPriceComposition.reduce(
    (sum, slice) => sum + Number(slice.percentage || 0),
    0,
  );

  const normalizedSearch = globalSearch.trim().toLowerCase();
  const assets = (assetsQuery.data ?? []).filter((asset) => {
    if (!normalizedSearch) {
      return true;
    }
    return (
      asset.name.toLowerCase().includes(normalizedSearch) ||
      asset.symbol.toLowerCase().includes(normalizedSearch) ||
      asset.category.toLowerCase().includes(normalizedSearch)
    );
  });

  return (
    <>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Assets &amp; Pricing</h1>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setCreateOpen(true)}
        >
          <Plus size={16} />
          <span>New Asset</span>
        </button>
      </div>

      {feedbackMessage ? (
        <div className="success-banner">{feedbackMessage}</div>
      ) : null}
      {errorMessage ? <div className="error-banner">{errorMessage}</div> : null}

      <section className="surface-card">
        {assetsQuery.isLoading ? (
          <div className="empty-state">Loading market assets...</div>
        ) : assets.length === 0 ? (
          <div className="empty-state">No assets found.</div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Category</th>
                  <th>Unit Price</th>
                  <th>Yield</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset, index) => {
                  const isMenuOpen = openMenuAssetId === asset.id;
                  const openUpward = index >= Math.max(0, assets.length - 2);
                  return (
                  <tr key={asset.id}>
                    <td>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                        }}
                      >
                        {asset.imageUrl && asset.imageUrl.startsWith('/uploads/') ? (
                          <img
                            src={asset.imageUrl}
                            alt={asset.name}
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 8,
                              objectFit: 'cover',
                              border: '1px solid var(--border-subtle)',
                              flexShrink: 0,
                            }}
                          />
                        ) : null}
                        <div>
                          <p className="table-primary-text">{asset.name}</p>
                          <p className="table-sub-text">
                            {asset.symbol} · {asset.locationValue}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>{asset.category}</td>
                    <td className="tabular-nums">
                      <strong>{formatNairaFull(asset.unitPriceKobo)}</strong>
                    </td>
                    <td>
                      {asset.supportsRecurringYield ? (
                        <span className="badge badge-green">Recurring</span>
                      ) : (
                        <span className="badge badge-muted">One-time</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge ${asset.isActive ? 'badge-green' : 'badge-red'}`}
                      >
                        {asset.isActive ? 'Active' : 'Paused'}
                      </span>
                    </td>
                    <td>
                      <div className="inline-actions">
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() => openEditModal(asset)}
                        >
                          Edit
                        </button>
                        <div className="row-menu-wrapper">
                          <button
                            type="button"
                            className="row-menu-trigger"
                            aria-label={`More actions for ${asset.name}`}
                            aria-expanded={isMenuOpen}
                            onClick={(event) => {
                              event.stopPropagation();
                              setOpenMenuAssetId(isMenuOpen ? null : asset.id);
                            }}
                          >
                            <MoreHorizontal size={15} />
                          </button>
                          {isMenuOpen ? (
                            <div
                              className={`row-menu-popover ${openUpward ? 'row-menu-popover-up' : ''}`}
                              onClick={(event) => event.stopPropagation()}
                            >
                              <button
                                type="button"
                                className="row-menu-item"
                                onClick={() => {
                                  setOpenMenuAssetId(null);
                                  setPriceTarget(asset);
                                  setNewPriceNaira(
                                    String(Math.round(asset.unitPriceKobo / 100)),
                                  );
                                  setPriceReason('');
                                }}
                              >
                                Update Price
                              </button>
                              <button
                                type="button"
                                className={`row-menu-item ${asset.isActive ? 'row-menu-item-danger' : ''}`}
                                onClick={() => {
                                  setOpenMenuAssetId(null);
                                  toggleActiveMutation.mutate(asset);
                                }}
                              >
                                {asset.isActive ? 'Pause' : 'Resume'}
                              </button>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ModalDialog
        title={`Edit Asset: ${editTarget?.name ?? ''}`}
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
      >
        <form className="bento-stack" onSubmit={handleEditSubmit}>
          <div className="form-grid">
            <div className="form-field form-field-full">
              <span className="form-label">Asset Photo</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                {editImageUrl ? (
                  <img
                    src={editImageUrl}
                    alt={editName}
                    className="update-thumb"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                    }}
                  />
                ) : null}
                <label className="btn-secondary" style={{ cursor: 'pointer' }}>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    style={{ display: 'none' }}
                    onChange={(event) => handlePhotoUpload(event, 'edit')}
                  />
                  <Upload size={14} />
                  <span>
                    {isUploadingEditPhoto ? 'Uploading...' : 'Upload Photo'}
                  </span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  style={{ flex: 1, minWidth: 180 }}
                  placeholder="Or paste image URL"
                  value={editImageUrl}
                  onChange={(event) => setEditImageUrl(event.target.value)}
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="edit-name">
                Name
              </label>
              <input
                id="edit-name"
                type="text"
                required
                className="form-input"
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="edit-subcategory">
                Subcategory
              </label>
              <input
                id="edit-subcategory"
                type="text"
                required
                className="form-input"
                value={editSubcategory}
                onChange={(event) => setEditSubcategory(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="edit-risk">
                Risk Level
              </label>
              <select
                id="edit-risk"
                className="form-select"
                value={editRiskLevel}
                onChange={(event) =>
                  setEditRiskLevel(event.target.value as CatalogRiskLevel)
                }
              >
                <option value={CatalogRiskLevel.LOW}>Low Risk</option>
                <option value={CatalogRiskLevel.MEDIUM}>Medium Risk</option>
                <option value={CatalogRiskLevel.HIGH}>High Risk</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="edit-location">
                Farm Location
              </label>
              <input
                id="edit-location"
                type="text"
                required
                className="form-input"
                value={editLocation}
                onChange={(event) => setEditLocation(event.target.value)}
              />
            </div>

            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="edit-tagline">
                Tagline
              </label>
              <input
                id="edit-tagline"
                type="text"
                required
                className="form-input"
                value={editTagline}
                onChange={(event) => setEditTagline(event.target.value)}
              />
            </div>

            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="edit-description">
                Description
              </label>
              <textarea
                id="edit-description"
                required
                className="form-textarea"
                value={editDescription}
                onChange={(event) => setEditDescription(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="edit-cycle">
                Growth Cycle Label
              </label>
              <input
                id="edit-cycle"
                type="text"
                className="form-input"
                value={editCycleValue}
                onChange={(event) => setEditCycleValue(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="edit-return">
                Expected Return Label
              </label>
              <input
                id="edit-return"
                type="text"
                className="form-input"
                value={editReturnValue}
                onChange={(event) => setEditReturnValue(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="edit-maturity">
                Maturity Days
              </label>
              <input
                id="edit-maturity"
                type="number"
                min="1"
                className="form-input tabular-nums"
                value={editMaturityDays}
                onChange={(event) => setEditMaturityDays(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="edit-insurance">
                Insurance Rate (%)
              </label>
              <input
                id="edit-insurance"
                type="number"
                step="0.1"
                min="0"
                max="50"
                className="form-input tabular-nums"
                value={editInsurancePercent}
                onChange={(event) => setEditInsurancePercent(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="edit-land">
                Required Land Units
              </label>
              <input
                id="edit-land"
                type="number"
                min="0"
                className="form-input tabular-nums"
                value={editRequiredLandUnits}
                onChange={(event) =>
                  setEditRequiredLandUnits(event.target.value)
                }
              />
            </div>

            <div className="form-field" style={{ justifyContent: 'center' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 13,
                  cursor: 'pointer',
                  marginTop: 18,
                }}
              >
                <input
                  type="checkbox"
                  checked={editSupportsYield}
                  onChange={(event) =>
                    setEditSupportsYield(event.target.checked)
                  }
                />
                <span>Recurring yield asset</span>
              </label>
            </div>
          </div>

          <div
            style={{
              borderTop: '1px solid var(--border-subtle)',
              paddingTop: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div className="toolbar-row">
              <div>
                <span className="form-label" style={{ display: 'block' }}>
                  Price Composition Breakdown
                </span>
                <span className="rail-text-sub">
                  Shown on the mobile Asset Detail screen (Total:{' '}
                  <strong
                    style={{
                      color:
                        Math.round(compositionTotal) === 100
                          ? 'var(--status-green)'
                          : 'var(--status-red)',
                    }}
                  >
                    {compositionTotal}%
                  </strong>
                  )
                </span>
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={() =>
                  setEditPriceComposition((prev) => [
                    ...prev,
                    {
                      id: `slice-${Date.now()}`,
                      label: 'New component',
                      percentage: 0,
                      tone: 'muted',
                    },
                  ])
                }
              >
                <Plus size={14} />
                <span>Add Row</span>
              </button>
            </div>

            {editPriceComposition.map((slice, index) => (
              <div
                key={slice.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1fr) 76px 102px 34px',
                  gap: 8,
                  alignItems: 'center',
                }}
              >
                <input
                  type="text"
                  className="form-input"
                  value={slice.label}
                  onChange={(event) =>
                    updateCompositionRow(index, { label: event.target.value })
                  }
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="form-input tabular-nums"
                  value={slice.percentage}
                  onChange={(event) =>
                    updateCompositionRow(index, {
                      percentage: Number(event.target.value),
                    })
                  }
                />
                <select
                  className="form-select"
                  value={slice.tone}
                  onChange={(event) =>
                    updateCompositionRow(index, {
                      tone: event.target.value as AdminPriceCompositionTone,
                    })
                  }
                >
                  <option value="forest">Forest</option>
                  <option value="success">Green</option>
                  <option value="accent">Gold</option>
                  <option value="muted">Muted</option>
                </select>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Remove row"
                  onClick={() =>
                    setEditPriceComposition((prev) =>
                      prev.filter((_, rowIndex) => rowIndex !== index),
                    )
                  }
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setEditTarget(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={editMutation.isPending || isUploadingEditPhoto}
            >
              {editMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        title={`Update Price: ${priceTarget?.name ?? ''}`}
        subtitle="Creates a price snapshot for the mobile Price Chart and recalculates user holdings"
        open={priceTarget !== null}
        onClose={() => setPriceTarget(null)}
      >
        <form className="bento-stack" onSubmit={handlePriceSubmit}>
          <div className="form-field">
            <label className="form-label" htmlFor="new-price-naira">
              New Unit Price (₦)
            </label>
            <input
              id="new-price-naira"
              type="number"
              min="1"
              required
              className="form-input tabular-nums"
              value={newPriceNaira}
              onChange={(event) => setNewPriceNaira(event.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="price-reason">
              Reason
            </label>
            <input
              id="price-reason"
              type="text"
              required
              placeholder="e.g. Seasonal feed cost adjustment"
              className="form-input"
              value={priceReason}
              onChange={(event) => setPriceReason(event.target.value)}
            />
          </div>
          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setPriceTarget(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={priceMutation.isPending}
            >
              {priceMutation.isPending ? 'Saving...' : 'Save Price'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        title="Create Market Asset"
        subtitle="Add a new investable asset to the unified market catalog"
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      >
        <form className="bento-stack" onSubmit={handleCreateSubmit}>
          <div className="form-grid">
            <div className="form-field form-field-full">
              <span className="form-label">Photo (optional)</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {createImageUrl ? (
                  <img
                    src={createImageUrl}
                    alt="New asset preview"
                    className="update-thumb"
                  />
                ) : null}
                <label className="btn-secondary" style={{ cursor: 'pointer' }}>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    style={{ display: 'none' }}
                    onChange={(event) => handlePhotoUpload(event, 'create')}
                  />
                  <Upload size={14} />
                  <span>
                    {isUploadingCreatePhoto ? 'Uploading...' : 'Upload Photo'}
                  </span>
                </label>
              </div>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="asset-name">
                Asset Name
              </label>
              <input
                id="asset-name"
                type="text"
                required
                className="form-input"
                placeholder="e.g. Broiler Chicken"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="asset-symbol">
                Symbol
              </label>
              <input
                id="asset-symbol"
                type="text"
                required
                className="form-input"
                placeholder="BRL"
                value={symbol}
                onChange={(event) => setSymbol(event.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="asset-slug">
                URL Slug
              </label>
              <input
                id="asset-slug"
                type="text"
                required
                className="form-input"
                placeholder="broiler-chicken"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="asset-category">
                Category
              </label>
              <select
                id="asset-category"
                className="form-select"
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as AssetCategory)
                }
              >
                <option value={AssetCategory.LIVESTOCK}>Livestock</option>
                <option value={AssetCategory.CROP}>Crop</option>
                <option value={AssetCategory.PLANTATION}>Plantation</option>
                <option value={AssetCategory.LAND}>Land</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="asset-price">
                Unit Price (₦)
              </label>
              <input
                id="asset-price"
                type="number"
                min="1"
                required
                className="form-input tabular-nums"
                value={unitPriceNaira}
                onChange={(event) => setUnitPriceNaira(event.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="asset-days">
                Maturity Days
              </label>
              <input
                id="asset-days"
                type="number"
                min="1"
                required
                className="form-input tabular-nums"
                value={maturityDays}
                onChange={(event) => setMaturityDays(event.target.value)}
              />
            </div>
            <div className="form-field form-field-full">
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={supportsRecurringYield}
                  onChange={(event) =>
                    setSupportsRecurringYield(event.target.checked)
                  }
                />
                <span>
                  Supports recurring yield payouts (e.g. Layer Hens, Oil Palm)
                </span>
              </label>
            </div>
          </div>
          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={createMutation.isPending || isUploadingCreatePhoto}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Asset'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </>
  );
}
