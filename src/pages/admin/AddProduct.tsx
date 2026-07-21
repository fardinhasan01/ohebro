import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { database } from '@/lib/firebase';
import { push, ref, set } from 'firebase/database';
import { uploadFileToCloudinary } from '@/lib/cloudinary';
import MobileFilePicker from '@/components/admin/MobileFilePicker';
import { Loader2, X } from 'lucide-react';
import { normalizeString, normalizeStringArray, sanitizeDatabaseValue } from '@/lib/rtdb';

const TAGS = ['Hot', 'Exclusive', 'Trending'];
const CATEGORIES = [
  'Retro',
  'Imported Retro',
  'BD Premium',
  'Imported Fan',
  'FAN Edition',
];

type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

interface FileWithPreview {
  file: File;
  preview: string;
  url?: string;
  status: UploadStatus;
  progress?: number;
  error?: string;
}

type UploadTarget =
  | { kind: 'main' }
  | { kind: 'additional'; index: number };

const AddProduct: React.FC = () => {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [mainPrice, setMainPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Retro');
  const [stock, setStock] = useState('10');
  const [rating, setRating] = useState('4.5');
  const [featured, setFeatured] = useState(false);
  const [mainImage, setMainImage] = useState<FileWithPreview | null>(null);
  const [additionalImages, setAdditionalImages] = useState<FileWithPreview[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [inStock, setInStock] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [overallProgress, setOverallProgress] = useState<number | null>(null);

  const parseFiniteNumber = (value: string, fallback = 0) => {
    const parsed = Number.parseFloat(String(value));
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const parseFiniteInt = (value: string, fallback = 0) => {
    const parsed = Number.parseInt(String(value), 10);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const setUploadProgress = (target: UploadTarget, progress: number) => {
    if (target.kind === 'main') {
      setMainImage((prev) => (prev ? { ...prev, progress } : prev));
      return;
    }

    setAdditionalImages((prev) =>
      prev.map((item, index) => (index === target.index ? { ...item, progress } : item))
    );
  };

  const setUploadSuccess = (target: UploadTarget, url: string) => {
    if (target.kind === 'main') {
      setMainImage((prev) =>
        prev ? { ...prev, url, status: 'success', progress: 100, error: undefined } : prev
      );
      return;
    }

    setAdditionalImages((prev) =>
      prev.map((item, index) =>
        index === target.index
          ? { ...item, url, status: 'success', progress: 100, error: undefined }
          : item
      )
    );
  };

  const markUploadError = (message: string) => {
    setMainImage((prev) => (prev ? { ...prev, status: 'error', error: message } : prev));
    setAdditionalImages((prev) =>
      prev.map((img) => ({ ...img, status: 'error', error: message }))
    );
  };

  const validateImageFile = (file: File): boolean => {
    if (
      !file.type.startsWith('image/') &&
      !file.name.match(/\.(jpe?g|png|gif|webp|avif)$/i)
    ) {
      toast({
        title: 'Invalid file',
        description: 'Please select an image file.',
        variant: 'destructive',
      });
      return false;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Images must be under 10MB.',
        variant: 'destructive',
      });
      return false;
    }

    return true;
  };

  const handleMainFiles = (files: File[]) => {
    const file = files[0];
    if (!file || !validateImageFile(file)) return;

    if (mainImage) URL.revokeObjectURL(mainImage.preview);
    setMainImage({ file, preview: URL.createObjectURL(file), status: 'idle' });
  };

  const handleAdditionalFiles = (files: File[]) => {
    const valid: FileWithPreview[] = [];

    for (const file of files) {
      if (!validateImageFile(file)) continue;
      valid.push({ file, preview: URL.createObjectURL(file), status: 'idle' });
    }

    if (additionalImages.length + valid.length > 5) {
      toast({
        title: 'Too many images',
        description: 'Maximum 5 additional images.',
        variant: 'destructive',
      });
      valid.forEach((item) => URL.revokeObjectURL(item.preview));
      return;
    }

    setAdditionalImages((prev) => [...prev, ...valid]);
  };

  const handleTagChange = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((value) => value !== tag) : [...prev, tag]));
  };

  const validate = () => {
    if (!name.trim()) {
      toast({
        title: 'Validation',
        description: 'Product name is required',
        variant: 'destructive',
      });
      return false;
    }

    const mainPriceNum = Number.parseFloat(mainPrice);
    if (!mainPrice.trim() || Number.isNaN(mainPriceNum) || mainPriceNum <= 0) {
      toast({
        title: 'Validation',
        description: 'Enter a valid main price',
        variant: 'destructive',
      });
      return false;
    }

    if (offerPrice.trim()) {
      const offerPriceNum = Number.parseFloat(offerPrice);
      if (
        Number.isNaN(offerPriceNum) ||
        offerPriceNum <= 0 ||
        offerPriceNum >= mainPriceNum
      ) {
        toast({
          title: 'Validation',
          description: 'Offer price must be less than main price',
          variant: 'destructive',
        });
        return false;
      }
    }

    if (!mainImage?.file) {
      toast({
        title: 'Validation',
        description: 'Main image is required',
        variant: 'destructive',
      });
      return false;
    }

    return true;
  };

  const uploadAllImages = async () => {
    if (!mainImage?.file) {
      throw new Error('Main image is required before uploading.');
    }

    const uploadQueue: Array<{ target: UploadTarget; file: File }> = [
      { target: { kind: 'main' }, file: mainImage.file },
      ...additionalImages.map((image, index) => ({
        target: { kind: 'additional', index } as UploadTarget,
        file: image.file,
      })),
    ];

    setOverallProgress(0);
    setMainImage((prev) =>
      prev ? { ...prev, status: 'uploading', progress: 0, error: undefined } : prev
    );
    setAdditionalImages((prev) =>
      prev.map((image) => ({ ...image, status: 'uploading', progress: 0, error: undefined }))
    );

    let completedUploads = 0;
    const markCompleted = () => {
      completedUploads += 1;
      setOverallProgress(Math.round((completedUploads / uploadQueue.length) * 100));
    };

    const uploadResults = await Promise.all(
      uploadQueue.map(async ({ target, file }) => {
        const result = await uploadFileToCloudinary(file, (progress) => {
          setUploadProgress(target, progress);
        });

        setUploadSuccess(target, result.secure_url);
        markCompleted();
        return result;
      })
    );

    const [mainImageResult, ...additionalResults] = uploadResults;

    return {
      mainImageUrl: mainImageResult.secure_url.trim(),
      additionalImageUrls: additionalResults
        .map((result) => result.secure_url.trim())
        .filter(Boolean),
    };
  };

  const resetForm = () => {
    if (mainImage) URL.revokeObjectURL(mainImage.preview);
    additionalImages.forEach((image) => URL.revokeObjectURL(image.preview));

    setName('');
    setMainPrice('');
    setOfferPrice('');
    setDescription('');
    setCategory('General');
    setStock('10');
    setRating('4.5');
    setFeatured(false);
    setMainImage(null);
    setAdditionalImages([]);
    setTags([]);
    setInStock(true);
    setOverallProgress(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      let mainImageUrl = '';
      let additionalImageUrls: string[] = [];

      try {
        const uploadedImages = await uploadAllImages();
        mainImageUrl = uploadedImages.mainImageUrl;
        additionalImageUrls = uploadedImages.additionalImageUrls;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Upload failed';
        console.error('Error uploading product images:', error);
        markUploadError(message);

        toast({
          title: 'Upload failed',
          description: message,
          variant: 'destructive',
        });
        return;
      }

      const imageGallery = [mainImageUrl, ...additionalImageUrls]
        .map(normalizeString)
        .filter(Boolean);
      const mainPriceValue = parseFiniteNumber(mainPrice, 0);
      const offerPriceValue = offerPrice.trim() ? parseFiniteNumber(offerPrice, NaN) : null;
      const stockValue = parseFiniteInt(stock, 0);
      const ratingValue = parseFiniteNumber(rating, 4.5);

      if (!mainImageUrl) {
        throw new Error('Main image upload did not return a secure URL');
      }

      if (!Number.isFinite(mainPriceValue) || mainPriceValue <= 0) {
        throw new Error('Main price is invalid');
      }

      if (
        offerPriceValue !== null &&
        (!Number.isFinite(offerPriceValue) ||
          offerPriceValue <= 0 ||
          offerPriceValue >= mainPriceValue)
      ) {
        throw new Error('Offer price is invalid');
      }

      if (!Number.isFinite(stockValue) || stockValue < 0) {
        throw new Error('Stock is invalid');
      }

      if (!Number.isFinite(ratingValue) || ratingValue < 0 || ratingValue > 5) {
        throw new Error('Rating is invalid');
      }

      const productData = {
        name: normalizeString(name),
        mainPrice: mainPriceValue,
        offerPrice: offerPriceValue,
        description: normalizeString(description),
        category: normalizeString(category) || 'General',
        stock: stockValue,
        rating: ratingValue,
        featured,
        mainImageUrl,
        mainImage: mainImageUrl,
        imageUrl: mainImageUrl,
        image: mainImageUrl,
        images: imageGallery,
        additionalImageUrls,
        media: {
          mainImageUrl,
          additionalImageUrls,
        },
        inStock,
        tags: normalizeStringArray(tags),
        createdAt: Date.now(),
      };

      const newProductRef = push(ref(database, 'products'));
      if (!newProductRef.key) {
        throw new Error('Could not generate a product key');
      }

      const productId = newProductRef.key;
      const productDataForDatabase = sanitizeDatabaseValue({
        ...productData,
        id: productId,
      }) as Record<string, unknown>;

      if (!productDataForDatabase || Array.isArray(productDataForDatabase)) {
        throw new Error('Product payload could not be normalized for Realtime Database');
      }

      const productDataForLog = {
        ...productDataForDatabase,
        createdAt: '[timestamp]',
      };

      console.log('RTDB path:', `products/${productId}`);
      console.log('RTDB Payload:', JSON.stringify(productDataForLog, null, 2));
      await set(newProductRef, productDataForDatabase);

      toast({ title: 'Success', description: 'Product added successfully!' });
      resetForm();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed';
      console.error('Error adding product:', error);

      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
      setOverallProgress(null);
    }
  };

  const isBusy = isSubmitting;

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-premium-200/60 bg-white/90 p-4 shadow-lg sm:p-6 space-y-5"
    >
      <h2 className="text-xl font-bold text-premium-700 sm:text-2xl">Add new product</h2>

      {overallProgress !== null && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-600">
            <span>Uploading media…</span>
            <span>{overallProgress}%</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>Product name</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="mt-1 min-h-11"
            disabled={isBusy}
          />
        </div>
        <div>
          <Label>Main price (৳)</Label>
          <Input
            inputMode="decimal"
            value={mainPrice}
            onChange={(e) => setMainPrice(e.target.value.replace(/[^\d.]/g, ''))}
            required
            placeholder="1200"
            className="mt-1 min-h-11"
            disabled={isBusy}
          />
        </div>
        <div>
          <Label>Category</Label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full min-h-11 rounded-md border border-input bg-background px-3 text-sm"
            disabled={isBusy}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label>Stock</Label>
          <Input
            inputMode="numeric"
            value={stock}
            onChange={(e) => setStock(e.target.value.replace(/\D/g, ''))}
            className="mt-1 min-h-11"
            disabled={isBusy}
          />
        </div>
        <div>
          <Label>Offer price (৳)</Label>
          <Input
            inputMode="decimal"
            value={offerPrice}
            onChange={(e) => setOfferPrice(e.target.value.replace(/[^\d.]/g, ''))}
            placeholder="Optional"
            className="mt-1 min-h-11"
            disabled={isBusy}
          />
        </div>
        <div>
          <Label>Rating (0–5)</Label>
          <Input
            inputMode="decimal"
            value={rating}
            onChange={(e) => setRating(e.target.value.replace(/[^\d.]/g, ''))}
            className="mt-1 min-h-11"
            disabled={isBusy}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 touch-manipulation">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="h-5 w-5"
            disabled={isBusy}
          />
          In stock
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 touch-manipulation">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="h-5 w-5"
            disabled={isBusy}
          />
          Featured
        </label>
      </div>

      <div>
        <Label>Description</Label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="mt-1 min-h-[88px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          disabled={isBusy}
        />
      </div>

      <MobileFilePicker
        label="Main image *"
        accept="image/*"
        onFiles={handleMainFiles}
        disabled={isBusy}
        hint="JPEG, PNG, WebP — max 10MB"
      />
      {mainImage && (
        <div className="relative inline-block">
          <img
            src={mainImage.url || mainImage.preview}
            alt="Main"
            className="h-28 w-28 rounded-lg border object-cover"
          />
          {mainImage.status === 'uploading' && mainImage.progress !== undefined && (
            <Progress value={mainImage.progress} className="mt-1 h-1 w-28" />
          )}
          <button
            type="button"
            className="absolute -right-2 -top-2 min-h-8 min-w-8 rounded-full bg-red-500 p-1 text-white touch-manipulation"
            onClick={() => {
              URL.revokeObjectURL(mainImage.preview);
              setMainImage(null);
            }}
            aria-label="Remove main image"
            disabled={isBusy}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <MobileFilePicker
        label="Additional images"
        accept="image/*"
        multiple
        onFiles={handleAdditionalFiles}
        disabled={isBusy}
        hint="Up to 5 images"
      />
      {additionalImages.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {additionalImages.map((img, index) => (
            <div key={index} className="relative">
              <img
                src={img.url || img.preview}
                alt=""
                className="h-16 w-16 rounded border object-cover"
              />
              {img.status === 'uploading' && img.progress !== undefined && (
                <Progress value={img.progress} className="mt-0.5 h-1 w-16" />
              )}
              <button
                type="button"
                className="absolute -right-1 -top-1 rounded-full bg-red-500 p-0.5 text-white touch-manipulation"
                onClick={() => {
                  URL.revokeObjectURL(img.preview);
                  setAdditionalImages((prev) => prev.filter((_, idx) => idx !== index));
                }}
                aria-label="Remove image"
                disabled={isBusy}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div>
        <Label>Tags</Label>
        <div className="mt-2 flex flex-wrap gap-4">
          {TAGS.map((tag) => (
            <label key={tag} className="flex min-h-11 cursor-pointer items-center gap-2 touch-manipulation">
              <input
                type="checkbox"
                checked={tags.includes(tag)}
                onChange={() => handleTagChange(tag)}
                className="h-5 w-5"
                disabled={isBusy}
              />
              {tag}
            </label>
          ))}
        </div>
      </div>

      <Button
        type="submit"
        disabled={isBusy}
        className="w-full min-h-12 touch-manipulation bg-gradient-to-r from-premium-500 to-emerald-600 text-base"
      >
        {isBusy ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {overallProgress !== null ? `Uploading ${overallProgress}%…` : 'Saving…'}
          </>
        ) : (
          'Add product'
        )}
      </Button>
    </form>
  );
};

export default AddProduct;
