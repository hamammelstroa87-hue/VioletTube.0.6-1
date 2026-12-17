// Смена аватарки пользователя
async function changeAvatar(file) {
  if (!currentUser) {
    alert("Сначала войдите в аккаунт!");
    return;
  }

  if (!file || !file.type.startsWith("image/")) {
    alert("Выберите изображение!");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Размер фотографии не должен превышать 5 МБ!");
    return;
  }

  try {
    const fileExt = file.name.split(".").pop().toLowerCase();
    const filePath = `${currentUser.id}/avatars/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("videos")
      .upload(filePath, file, {
        upsert: true,
        contentType: file.type
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from("videos")
      .getPublicUrl(filePath);

    const avatarUrl = data.publicUrl;

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: avatarUrl })
      .eq("id", currentUser.id);

    if (updateError) throw updateError;

    // Обновляем аватарки на странице
    document.querySelectorAll(".avatar").forEach(img => {
      img.src = avatarUrl;
    });

    alert("Аватарка успешно изменена! 💜");

  } catch (error) {
    console.error("Ошибка аватарки:", error);
    alert("Не удалось изменить аватарку: " + error.message);
  }
}