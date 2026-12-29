class SoulsteadsAcp < Formula
  desc "Install the Soulsteads acp CLI"
  homepage "https://github.com/soulsteads/soulsteads-acp"
  version "0.2.1"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-acp/releases/download/v0.2.1/soulsteads-acp-v0.2.1-linux-x86_64.tar.gz"
      sha256 "e49244098e6f75dd8aabf3ec04ee57f76cb779eb63a947f530d408bfd591ad84"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-acp/releases/download/v0.2.1/soulsteads-acp-v0.2.1-linux-aarch64.tar.gz"
      sha256 "26c7e2065be3e6c7b4486a8257a943b934b5a28099697afd290d251646efb4e8"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-acp/releases/download/v0.2.1/soulsteads-acp-v0.2.1-macos-arm64.tar.gz"
      sha256 "d5abafc773cb4efd3b9df8042c2a29d12467f84dd2945c1832b9e02f853e8a7f"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-acp/releases/download/v0.2.1/soulsteads-acp-v0.2.1-macos-x86_64.tar.gz"
      sha256 "f9d9fecc6de17022b32e54ac3569b532386da00dd8e276b36d06b82417cb13fd"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-acp"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-acp"
    elsif platform == "macos-arm64"
      bin.install "soulsteads-acp"
    elsif platform == "macos-x86_64"
      bin.install "soulsteads-acp"
    else
      odie "No prebuilt package for #{platform}."
    end
    pkgshare.install "LICENSE", "NOTICE", "THIRD-PARTY-NOTICES", "THIRD-PARTY-NOTICES.sha256"
  end

  test do
    system bin/"soulsteads-acp", "--help"
    assert_path_exists pkgshare/"LICENSE"
    assert_path_exists pkgshare/"NOTICE"
    assert_path_exists pkgshare/"THIRD-PARTY-NOTICES"
    assert_path_exists pkgshare/"THIRD-PARTY-NOTICES.sha256"
  end
end
