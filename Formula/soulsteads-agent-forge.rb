class SoulsteadsAgentForge < Formula
  desc "Install the Soulsteads forge CLI"
  homepage "https://github.com/soulsteads/soulsteads-agent-forge"
  version "0.4.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-forge/releases/download/v0.4.0/soulsteads-agent-forge-linux-x86_64.tar.gz"
      sha256 "9100dfbe1f1452fe43e4f156d0d1dc4954677692df93dd9eb91b008a48003e4c"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-forge/releases/download/v0.4.0/soulsteads-agent-forge-linux-aarch64.tar.gz"
      sha256 "3d32aae534e6abc7557885da057e48ec5f651bbd0ffa0ddc4d7fbc28fbd1a5d4"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-forge/releases/download/v0.4.0/soulsteads-agent-forge-macos-arm64.tar.gz"
      sha256 "5fb79350fa8fd61444116bd10c01205e81cbe45f723603d304f6443bea74bd3b"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-forge/releases/download/v0.4.0/soulsteads-agent-forge-macos-x86_64.tar.gz"
      sha256 "26fbfb26d6711c551453335484f66f1f63a9cf43b0cae222b20a506a5a6a7073"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-forge"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-forge"
    elsif platform == "macos-arm64"
      bin.install "soulsteads-forge"
    elsif platform == "macos-x86_64"
      bin.install "soulsteads-forge"
    else
      odie "No prebuilt package for #{platform}."
    end
    pkgshare.install "LICENSE", "NOTICE", "THIRD_PARTY_NOTICES.md", "dependency-notices"
  end

  test do
    system bin/"soulsteads-forge", "--help"
    assert_path_exists pkgshare/"LICENSE"
    assert_path_exists pkgshare/"NOTICE"
    assert_path_exists pkgshare/"THIRD_PARTY_NOTICES.md"
    assert_path_exists pkgshare/"dependency-notices"
  end
end
